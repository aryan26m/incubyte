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

describe('Events API (Integration)', () => {
  let dbHandle: TempDbHandle;
  let app: Express;
  let tokens: AuthTokens;

  beforeEach(async () => {
    dbHandle = createTempDatabase();
    app = createApp({ db: dbHandle.db, jwtSecret: 'events-test-secret' });
    tokens = await seedTestUsers(app, dbHandle.db);
  });

  afterEach(() => {
    dbHandle.cleanup();
  });

  it('protects all /api/events endpoints against unauthenticated access', async () => {
    expect((await request(app).get('/api/events')).status).toBe(401);
    expect((await request(app).get('/api/events/search?name=test')).status).toBe(401);
    expect((await request(app).post('/api/events').send({})).status).toBe(401);
    expect((await request(app).put('/api/events/123').send({})).status).toBe(401);
    expect((await request(app).delete('/api/events/123')).status).toBe(401);
  });

  it('restricts event creation, update, and deletion to Admin users only', async () => {
    const payload = {
      eventCode: 'USR-01',
      name: 'Unauthorized Event',
      venue: 'Nowhere',
      category: 'concert',
      dateTime: futureIso(5),
      ticketPrice: 50,
      seatsAvailable: 100
    };

    const postRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${tokens.userToken}`)
      .send(payload);
    expect(postRes.status).toBe(403);

    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${tokens.adminToken}`)
      .send(payload);
    expect(created.status).toBe(201);

    const putRes = await request(app)
      .put(`/api/events/${created.body.event.id}`)
      .set('Authorization', `Bearer ${tokens.userToken}`)
      .send({ name: 'Hijacked' });
    expect(putRes.status).toBe(403);

    const delRes = await request(app)
      .delete(`/api/events/${created.body.event.id}`)
      .set('Authorization', `Bearer ${tokens.userToken}`);
    expect(delRes.status).toBe(403);
  });

  it('enforces unique eventCode on POST and PUT and filters out past events in GET /api/events', async () => {
    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${tokens.adminToken}`)
      .send({
        eventCode: 'PAST-100',
        name: 'Already Happened',
        venue: 'Old Venue',
        category: 'theatre',
        dateTime: pastIso(1),
        ticketPrice: 20,
        seatsAvailable: 10
      });

    const first = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${tokens.adminToken}`)
      .send({
        eventCode: 'UCL-2026',
        name: 'UCL Final Watch Party',
        venue: 'Washington Ave, Manchester',
        category: 'sports',
        dateTime: futureIso(4),
        ticketPrice: 24,
        seatsAvailable: 50
      });
    expect(first.status).toBe(201);

    const dup = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${tokens.adminToken}`)
      .send({
        eventCode: 'ucl-2026',
        name: 'Duplicate Code',
        venue: 'Another Place',
        category: 'sports',
        dateTime: futureIso(6),
        ticketPrice: 30,
        seatsAvailable: 20
      });
    expect(dup.status).toBe(409);
    expect(dup.body.error).toMatch(/code/i);

    const listRes = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${tokens.userToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.events).toHaveLength(1);
    expect(listRes.body.events[0].eventCode).toBe('UCL-2026');
  });

  it('GET /api/events/search supports filtering by name, venue, category, date range, and price range', async () => {
    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${tokens.adminToken}`)
      .send({
        eventCode: 'EXPO-01',
        name: 'Expo Paint & Coatings',
        venue: 'Manchester Arena',
        category: 'conference',
        dateTime: futureIso(3),
        ticketPrice: 300,
        seatsAvailable: 200
      });

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${tokens.adminToken}`)
      .send({
        eventCode: 'JAZZ-01',
        name: 'Midnight Jazz Session',
        venue: 'London Blue Note',
        category: 'concert',
        dateTime: futureIso(15),
        ticketPrice: 24,
        seatsAvailable: 60
      });

    const byCategory = await request(app)
      .get('/api/events/search?category=concert')
      .set('Authorization', `Bearer ${tokens.userToken}`);
    expect(byCategory.status).toBe(200);
    expect(byCategory.body.events).toHaveLength(1);
    expect(byCategory.body.events[0].eventCode).toBe('JAZZ-01');

    const byPriceAndVenue = await request(app)
      .get('/api/events/search?venue=Manchester&minPrice=200&maxPrice=400')
      .set('Authorization', `Bearer ${tokens.userToken}`);
    expect(byPriceAndVenue.status).toBe(200);
    expect(byPriceAndVenue.body.events).toHaveLength(1);
    expect(byPriceAndVenue.body.events[0].eventCode).toBe('EXPO-01');

    const byDateWindow = await request(app)
      .get(`/api/events/search?startDate=${futureIso(10)}&endDate=${futureIso(20)}`)
      .set('Authorization', `Bearer ${tokens.userToken}`);
    expect(byDateWindow.status).toBe(200);
    expect(byDateWindow.body.events).toHaveLength(1);
    expect(byDateWindow.body.events[0].eventCode).toBe('JAZZ-01');
  });

  it('allows Admin to update and delete events', async () => {
    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${tokens.adminToken}`)
      .send({
        eventCode: 'THTR-01',
        name: 'Hamlet Modern',
        venue: 'Royal Theatre',
        category: 'theatre',
        dateTime: futureIso(9),
        ticketPrice: 55,
        seatsAvailable: 80
      });

    const id = created.body.event.id;
    const updated = await request(app)
      .put(`/api/events/${id}`)
      .set('Authorization', `Bearer ${tokens.adminToken}`)
      .send({ name: 'Hamlet Revisited', ticketPrice: 65 });
    expect(updated.status).toBe(200);
    expect(updated.body.event.name).toBe('Hamlet Revisited');
    expect(updated.body.event.ticketPrice).toBe(65);

    const deleted = await request(app)
      .delete(`/api/events/${id}`)
      .set('Authorization', `Bearer ${tokens.adminToken}`);
    expect(deleted.status).toBe(200);

    const getMissing = await request(app)
      .get(`/api/events/${id}`)
      .set('Authorization', `Bearer ${tokens.userToken}`);
    expect(getMissing.status).toBe(404);
  });

  it('accepts custom event categories beyond examples, rejects malformed JSON with 400, and deletes events cleanly even with existing bookings', async () => {
    const customCatRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${tokens.adminToken}`)
      .send({
        eventCode: 'COM-01',
        name: 'Late Night Standup',
        venue: 'Comedy Store Manchester',
        category: 'Comedy',
        dateTime: futureIso(5),
        ticketPrice: 22,
        seatsAvailable: 50
      });

    expect(customCatRes.status).toBe(201);
    expect(customCatRes.body.event.category).toBe('comedy');

    // Book tickets then delete event as Admin (must not fail FK constraint)
    const bookRes = await request(app)
      .post(`/api/events/${customCatRes.body.event.id}/book`)
      .set('Authorization', `Bearer ${tokens.userToken}`)
      .send({ tickets: 2 });
    expect(bookRes.status).toBe(201);

    const deleteBooked = await request(app)
      .delete(`/api/events/${customCatRes.body.event.id}`)
      .set('Authorization', `Bearer ${tokens.adminToken}`);
    expect(deleteBooked.status).toBe(200);

    // Malformed JSON payload returns 400, not 500
    const badJsonRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${tokens.adminToken}`)
      .set('Content-Type', 'application/json')
      .send('{"eventCode": broken-json');
    expect(badJsonRes.status).toBe(400);
  });
});
