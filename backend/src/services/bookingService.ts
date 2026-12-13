import crypto from 'node:crypto';
import { NotFoundError, ValidationError } from '../domain/errors.js';
import type { BookingWithEvent, EventRecord } from '../domain/types.js';
import type { IBookingRepository, IEventRepository } from '../repositories/interfaces.js';

export class BookingService {
  constructor(
    private readonly bookingRepository: IBookingRepository,
    private readonly eventRepository: IEventRepository
  ) {}

  bookTickets(userId: string, eventId: string, tickets: number): BookingWithEvent {
    if (!Number.isInteger(tickets) || tickets < 1) {
      throw new ValidationError('Ticket count must be a whole number of at least 1');
    }

    return this.bookingRepository.bookTicketsAtomic({
      bookingId: crypto.randomUUID(),
      userId,
      eventId,
      tickets,
      nowIso: new Date().toISOString()
    });
  }

  addSeats(eventId: string, seats: number): EventRecord {
    if (!Number.isInteger(seats) || seats < 1) {
      throw new ValidationError('Seats to add must be a whole number of at least 1');
    }

    const updated = this.eventRepository.addSeats(eventId, seats, new Date().toISOString());
    if (!updated) {
      throw new NotFoundError('Event not found');
    }
    return updated;
  }

  getUserBookings(userId: string): BookingWithEvent[] {
    return this.bookingRepository.findByUserId(userId);
  }

  cancelBooking(userId: string, bookingId: string): BookingWithEvent {
    return this.bookingRepository.cancelBookingAtomic(bookingId, userId, new Date().toISOString());
  }
}
