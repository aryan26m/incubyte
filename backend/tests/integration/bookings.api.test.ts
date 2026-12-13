import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { Express } from 'express';
import { createApp } from '../../src/app.js';
import {
  createTempDatabase,
  futureIso,
  pastIso,
  seedTestUsers,
  type AuthTokens,
  type TempDbHandle
} from '../helpers/testContext.js';

describe('Bookings & Seat Allocation API (Integration)', () => {
  let dbHandle: TempDbHandle;
  let app: Express;
  let tokens: AuthTokens;
  let eventId: string;

  beforeEach(async () => {
    dbHandle = createTempDatabase();
    app = createApp({ db: dbHandle.db, jwtSecret: 'bookings-test-secret' });
    tokens = await seedTestUsers(app, dbHandle.db);

    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${tokens.adminToken}`)
      .send({
        eventCode: 'LIVE-900',
        name: 'Champions Watch Party',
        venue: 'Washington Ave, Manchester',
        category: 'sports',
        dateTime: futureIso(7),
        ticketPrice: 24,
        seatsAvailable: 10
      });

    eventId = created.body.event.id;
  });

  afterEach(() => {
    dbHandle.cleanup();
  });

  it('requires authentication on booking and add-seats endpoints', async () => {
    expect((await request(app).post(`/api/events/${eventId}/book`).send({ tickets: 1 })).status).toBe(401);
    expect((await request(app).post(`/api/events/${eventId}/add-seats`).send({ seats: 10 })).status).toBe(401);
    expect((await request(app).get('/api/bookings/me')).status).toBe(401);
    expect((await request(app).post('/api/bookings/123/cancel')).status).toBe(401);
  });

  it('POST /api/events/:id/book books tickets, calculates totalPrice, and updates seatsAvailable', async () => {
    const bookRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${tokens.userToken}`)
      .send({ tickets: 3 });

    expect(bookRes.status).toBe(201);
    expect(bookRes.body.booking).toMatchObject({
      eventId,
      userId: tokens.userId,
      tickets: 3,
      totalPrice: 72,
      status: 'confirmed'
    });

    const eventRes = await request(app)
      .get(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${tokens.userToken}`);
    expect(eventRes.body.event.seatsAvailable).toBe(7);
  });

  it('rejects invalid ticket counts, insufficient seats, and past events cleanly', async () => {
    const zeroRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${tokens.userToken}`)
      .send({ tickets: 0 });
    expect(zeroRes.status).toBe(400);

    const floatRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${tokens.userToken}`)
      .send({ tickets: 2.5 });
    expect(floatRes.status).toBe(400);

    const overRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${tokens.userToken}`)
      .send({ tickets: 99 });
    expect(overRes.status).toBe(409);

    const eventRes = await request(app)
      .get(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${tokens.userToken}`);
    expect(eventRes.body.event.seatsAvailable).toBe(10);

    const pastEvent = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${tokens.adminToken}`)
      .send({
        eventCode: 'PAST-BOOK',
        name: 'Expired Event',
        venue: 'Old Venue',
        category: 'cinema',
        dateTime: pastIso(2),
        ticketPrice: 15,
        seatsAvailable: 20
      });

    const pastBookRes = await request(app)
      .post(`/api/events/${pastEvent.body.event.id}/book`)
      .set('Authorization', `Bearer ${tokens.userToken}`)
      .send({ tickets: 1 });
    expect(pastBookRes.status).toBe(400);
  });

  it('POST /api/events/:id/add-seats is Admin only and adds seats to an event', async () => {
    const userAttempt = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${tokens.userToken}`)
      .send({ seats: 50 });
    expect(userAttempt.status).toBe(403);

    const adminAttempt = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${tokens.adminToken}`)
      .send({ seats: 50 });
    expect(adminAttempt.status).toBe(200);
    expect(adminAttempt.body.event.seatsAvailable).toBe(60);
  });

  it('GET /api/bookings/me returns only the caller bookings and POST /api/bookings/:id/cancel enforces ownership and single cancel', async () => {
    const bookRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${tokens.userToken}`)
      .send({ tickets: 4 });
    const bookingId = bookRes.body.booking.id;

    // Admin has no bookings yet
    const adminBookings = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${tokens.adminToken}`);
    expect(adminBookings.status).toBe(200);
    expect(adminBookings.body.bookings).toHaveLength(0);

    // Caller sees their booking with event details
    const userBookings = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${tokens.userToken}`);
    expect(userBookings.status).toBe(200);
    expect(userBookings.body.bookings).toHaveLength(1);
    expect(userBookings.body.bookings[0].event.eventCode).toBe('LIVE-900');

    // Different user (even Admin) cannot cancel someone else's booking
    const forbiddenCancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${tokens.adminToken}`);
    expect(forbiddenCancel.status).toBe(403);

    // Owner cancels booking
    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${tokens.userToken}`);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.booking.status).toBe('cancelled');

    // Seats restored to 10
    const eventAfterCancel = await request(app)
      .get(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${tokens.userToken}`);
    expect(eventAfterCancel.body.event.seatsAvailable).toBe(10);

    // Second cancel fails and keeps seats at 10
    const doubleCancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${tokens.userToken}`);
    expect(doubleCancel.status).toBe(409);

    const eventAfterDouble = await request(app)
      .get(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${tokens.userToken}`);
    expect(eventAfterDouble.body.event.seatsAvailable).toBe(10);
  });
});
