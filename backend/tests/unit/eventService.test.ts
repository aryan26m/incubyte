import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { EventService } from '../../src/services/eventService.js';
import { SqliteEventRepository } from '../../src/repositories/sqliteEventRepository.js';
import { ConflictError, NotFoundError, ValidationError } from '../../src/domain/errors.js';
import {
  createTempDatabase,
  futureIso,
  pastIso,
  type TempDbHandle
} from '../helpers/testContext.js';

describe('EventService (Unit)', () => {
  let dbHandle: TempDbHandle;
  let eventRepo: SqliteEventRepository;
  let eventService: EventService;

  beforeEach(() => {
    dbHandle = createTempDatabase();
    eventRepo = new SqliteEventRepository(dbHandle.db);
    eventService = new EventService(eventRepo);
  });

  afterEach(() => {
    dbHandle.cleanup();
  });

  it('creates an event with normalized unique event code', () => {
    const created = eventService.createEvent({
      eventCode: ' conc-2027-01 ',
      name: 'Neon Echo Concert',
      venue: 'Manchester Arena',
      category: 'concert',
      dateTime: futureIso(10),
      ticketPrice: 49.5,
      seatsAvailable: 120
    });

    expect(created.id).toBeTruthy();
    expect(created.eventCode).toBe('CONC-2027-01');
    expect(created.totalSeats).toBe(120);
    expect(created.seatsAvailable).toBe(120);
  });

  it('rejects duplicate event codes case-insensitively', () => {
    eventService.createEvent({
      eventCode: 'TECH-01',
      name: 'AI Summit',
      venue: 'London ExCeL',
      category: 'conference',
      dateTime: futureIso(14),
      ticketPrice: 150,
      seatsAvailable: 200
    });

    expect(() =>
      eventService.createEvent({
        eventCode: 'tech-01',
        name: 'Another Event',
        venue: 'Elsewhere',
        category: 'conference',
        dateTime: futureIso(20),
        ticketPrice: 99,
        seatsAvailable: 50
      })
    ).toThrow(ConflictError);
  });

  it('lists only upcoming events sorted chronologically', () => {
    eventService.createEvent({
      eventCode: 'PAST-01',
      name: 'Past Show',
      venue: 'Old Hall',
      category: 'theatre',
      dateTime: pastIso(2),
      ticketPrice: 30,
      seatsAvailable: 20
    });
    eventService.createEvent({
      eventCode: 'LATER-01',
      name: 'Later Concert',
      venue: 'Main Stage',
      category: 'concert',
      dateTime: futureIso(25),
      ticketPrice: 80,
      seatsAvailable: 100
    });
    eventService.createEvent({
      eventCode: 'SOON-01',
      name: 'Soon Match',
      venue: 'City Stadium',
      category: 'sports',
      dateTime: futureIso(3),
      ticketPrice: 45,
      seatsAvailable: 300
    });

    const upcoming = eventService.listUpcomingEvents();
    expect(upcoming.map((e) => e.eventCode)).toEqual(['SOON-01', 'LATER-01']);
  });

  it('searches events by name, venue, category, date range, and price range', () => {
    const targetDate = futureIso(7);
    eventService.createEvent({
      eventCode: 'CONC-1',
      name: 'Midnight Synthwave Live',
      venue: 'O2 Apollo Manchester',
      category: 'concert',
      dateTime: targetDate,
      ticketPrice: 35,
      seatsAvailable: 80
    });
    eventService.createEvent({
      eventCode: 'CONF-1',
      name: 'Cloud Architecture Conf',
      venue: 'Berlin Hub',
      category: 'conference',
      dateTime: futureIso(30),
      ticketPrice: 299,
      seatsAvailable: 150
    });

    expect(eventService.searchEvents({ name: 'synthwave' })).toHaveLength(1);
    expect(eventService.searchEvents({ venue: 'Apollo' })).toHaveLength(1);
    expect(eventService.searchEvents({ category: 'conference' })).toHaveLength(1);
    expect(eventService.searchEvents({ minPrice: 20, maxPrice: 50 })).toHaveLength(1);
    expect(
      eventService.searchEvents({
        startDate: futureIso(5),
        endDate: futureIso(10)
      })
    ).toHaveLength(1);

    expect(() =>
      eventService.searchEvents({ minPrice: 100, maxPrice: 20 })
    ).toThrow(ValidationError);
  });

  it('updates event details while enforcing unique eventCode across other events', () => {
    const first = eventService.createEvent({
      eventCode: 'EVT-A',
      name: 'First Event',
      venue: 'Venue A',
      category: 'concert',
      dateTime: futureIso(5),
      ticketPrice: 25,
      seatsAvailable: 40
    });
    eventService.createEvent({
      eventCode: 'EVT-B',
      name: 'Second Event',
      venue: 'Venue B',
      category: 'sports',
      dateTime: futureIso(8),
      ticketPrice: 60,
      seatsAvailable: 90
    });

    // Updating own event keeping same code succeeds
    const updated = eventService.updateEvent(first.id, {
      eventCode: 'EVT-A',
      ticketPrice: 30
    });
    expect(updated.ticketPrice).toBe(30);

    // Colliding with another event's code fails
    expect(() =>
      eventService.updateEvent(first.id, { eventCode: 'evt-b' })
    ).toThrow(ConflictError);
  });

  it('deletes an event and throws NotFoundError for unknown IDs', () => {
    const created = eventService.createEvent({
      eventCode: 'DEL-01',
      name: 'Temp Event',
      venue: 'Test Venue',
      category: 'theatre',
      dateTime: futureIso(12),
      ticketPrice: 40,
      seatsAvailable: 10
    });

    eventService.deleteEvent(created.id);
    expect(() => eventService.getEventById(created.id)).toThrow(NotFoundError);
    expect(() => eventService.deleteEvent('missing-id')).toThrow(NotFoundError);
  });
});
