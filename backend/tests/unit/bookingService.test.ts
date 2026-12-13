import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BookingService } from '../../src/services/bookingService.js';
import { EventService } from '../../src/services/eventService.js';
import { SqliteBookingRepository } from '../../src/repositories/sqliteBookingRepository.js';
import { SqliteEventRepository } from '../../src/repositories/sqliteEventRepository.js';
import { SqliteUserRepository } from '../../src/repositories/sqliteUserRepository.js';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError
} from '../../src/domain/errors.js';
import {
  createTempDatabase,
  futureIso,
  pastIso,
  type TempDbHandle
} from '../helpers/testContext.js';

describe('BookingService (Unit)', () => {
  let dbHandle: TempDbHandle;
  let eventService: EventService;
  let bookingService: BookingService;
  let userAId: string;
  let userBId: string;

  beforeEach(() => {
    dbHandle = createTempDatabase();
    const userRepo = new SqliteUserRepository(dbHandle.db);
    const eventRepo = new SqliteEventRepository(dbHandle.db);
    const bookingRepo = new SqliteBookingRepository(dbHandle.db);

    eventService = new EventService(eventRepo);
    bookingService = new BookingService(bookingRepo, eventRepo);

    userAId = crypto.randomUUID();
    userBId = crypto.randomUUID();
    userRepo.create({
      id: userAId,
      name: 'Alice',
      email: 'alice@test.dev',
      passwordHash: 'hash',
      role: 'user',
      createdAt: new Date().toISOString()
    });
    userRepo.create({
      id: userBId,
      name: 'Bob',
      email: 'bob@test.dev',
      passwordHash: 'hash',
      role: 'user',
      createdAt: new Date().toISOString()
    });
  });

  afterEach(() => {
    dbHandle.cleanup();
  });

  it('books tickets atomically, snapshots totalPrice, and decrements seatsAvailable', () => {
    const event = eventService.createEvent({
      eventCode: 'BOOK-01',
      name: 'Synth Night',
      venue: 'Electric Brixton',
      category: 'concert',
      dateTime: futureIso(6),
      ticketPrice: 42.5,
      seatsAvailable: 10
    });

    const booking = bookingService.bookTickets(userAId, event.id, 3);
    expect(booking.userId).toBe(userAId);
    expect(booking.eventId).toBe(event.id);
    expect(booking.tickets).toBe(3);
    expect(booking.totalPrice).toBe(127.5);
    expect(booking.status).toBe('confirmed');
    expect(booking.bookedAt).toBeTruthy();

    // Update event price later; historical booking totalPrice must stay 127.5
    eventService.updateEvent(event.id, { ticketPrice: 99 });
    const myBookings = bookingService.getUserBookings(userAId);
    expect(myBookings[0].totalPrice).toBe(127.5);
    expect(eventService.getEventById(event.id).seatsAvailable).toBe(7);
  });

  it('rejects invalid ticket counts and overselling without mutating seats', () => {
    const event = eventService.createEvent({
      eventCode: 'CAP-01',
      name: 'Intimate Acoustic',
      venue: 'Small Room',
      category: 'concert',
      dateTime: futureIso(5),
      ticketPrice: 20,
      seatsAvailable: 4
    });

    expect(() => bookingService.bookTickets(userAId, event.id, 0)).toThrow(ValidationError);
    expect(() => bookingService.bookTickets(userAId, event.id, -1)).toThrow(ValidationError);
    expect(() => bookingService.bookTickets(userAId, event.id, 1.5)).toThrow(ValidationError);
    expect(() => bookingService.bookTickets(userAId, event.id, 5)).toThrow(ConflictError);

    expect(eventService.getEventById(event.id).seatsAvailable).toBe(4);
  });

  it('rejects booking an event that has already started or passed', () => {
    const pastEvent = eventService.createEvent({
      eventCode: 'OLD-01',
      name: 'Yesterday Show',
      venue: 'Old Hall',
      category: 'theatre',
      dateTime: pastIso(1),
      ticketPrice: 25,
      seatsAvailable: 50
    });

    expect(() => bookingService.bookTickets(userAId, pastEvent.id, 2)).toThrow(ValidationError);
    expect(eventService.getEventById(pastEvent.id).seatsAvailable).toBe(50);
  });

  it('adds seats to an event and rejects invalid seat amounts', () => {
    const event = eventService.createEvent({
      eventCode: 'SEAT-01',
      name: 'Stadium Cup',
      venue: 'Wembley',
      category: 'sports',
      dateTime: futureIso(10),
      ticketPrice: 75,
      seatsAvailable: 10
    });

    const updated = bookingService.addSeats(event.id, 50);
    expect(updated.seatsAvailable).toBe(60);
    expect(updated.totalSeats).toBe(60);

    expect(() => bookingService.addSeats(event.id, 0)).toThrow(ValidationError);
    expect(() => bookingService.addSeats('missing', 10)).toThrow(NotFoundError);
  });

  it('cancels a booking only for the owner before event start and prevents double cancellation', () => {
    const event = eventService.createEvent({
      eventCode: 'CANC-01',
      name: 'Expo Paint & Coatings',
      venue: 'Manchester Central',
      category: 'conference',
      dateTime: futureIso(8),
      ticketPrice: 300,
      seatsAvailable: 20
    });

    const booking = bookingService.bookTickets(userAId, event.id, 4);
    expect(eventService.getEventById(event.id).seatsAvailable).toBe(16);

    // Another user cannot cancel
    expect(() => bookingService.cancelBooking(userBId, booking.id)).toThrow(ForbiddenError);
    expect(eventService.getEventById(event.id).seatsAvailable).toBe(16);

    // Owner cancels cleanly
    const cancelled = bookingService.cancelBooking(userAId, booking.id);
    expect(cancelled.status).toBe('cancelled');
    expect(eventService.getEventById(event.id).seatsAvailable).toBe(20);

    // Cannot cancel twice
    expect(() => bookingService.cancelBooking(userAId, booking.id)).toThrow(ConflictError);
    expect(eventService.getEventById(event.id).seatsAvailable).toBe(20);
  });

  it('prevents cancellation once the event has started', () => {
    const event = eventService.createEvent({
      eventCode: 'STARTED-01',
      name: 'Live Now',
      venue: 'Arena',
      category: 'concert',
      dateTime: futureIso(2),
      ticketPrice: 40,
      seatsAvailable: 30
    });

    const booking = bookingService.bookTickets(userAId, event.id, 2);

    // Simulate event start time moving into the past
    eventService.updateEvent(event.id, { dateTime: pastIso(1) });

    expect(() => bookingService.cancelBooking(userAId, booking.id)).toThrow(ValidationError);
    expect(eventService.getEventById(event.id).seatsAvailable).toBe(28);
  });
});
