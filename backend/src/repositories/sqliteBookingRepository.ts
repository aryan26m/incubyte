import type { AppDatabase } from '../db/database.js';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError
} from '../domain/errors.js';
import type { BookingStatus, BookingWithEvent, EventCategory } from '../domain/types.js';
import type { CreateBookingAtomicInput, IBookingRepository } from './interfaces.js';

interface BookingJoinRow {
  id: string;
  user_id: string;
  event_id: string;
  tickets: number;
  total_price: number;
  booked_at: string;
  status: BookingStatus;
  e_id: string;
  e_code: string;
  e_name: string;
  e_venue: string;
  e_category: EventCategory;
  e_date_time: string;
  e_ticket_price: number;
  e_seats_available: number;
  e_image_url: string;
}

export class SqliteBookingRepository implements IBookingRepository {
  constructor(private readonly db: AppDatabase) {}

  bookTicketsAtomic(input: CreateBookingAtomicInput): BookingWithEvent {
    const runBookingTx = this.db.transaction((params: CreateBookingAtomicInput) => {
      const event = this.db
        .prepare(
          'SELECT id, date_time, ticket_price, seats_available FROM events WHERE id = ?'
        )
        .get(params.eventId) as
        | { id: string; date_time: string; ticket_price: number; seats_available: number }
        | undefined;

      if (!event) {
        throw new NotFoundError('Event not found');
      }

      if (new Date(event.date_time).getTime() <= new Date(params.nowIso).getTime()) {
        throw new ValidationError('Cannot book tickets for an event that has already started or passed');
      }

      const updateResult = this.db
        .prepare(
          `UPDATE events
           SET seats_available = seats_available - ?, updated_at = ?
           WHERE id = ? AND seats_available >= ?`
        )
        .run(params.tickets, params.nowIso, params.eventId, params.tickets);

      if (updateResult.changes === 0) {
        throw new ConflictError(
          `Not enough seats available (requested ${params.tickets}, remaining ${event.seats_available})`
        );
      }

      const totalPrice = Number((Number(event.ticket_price) * params.tickets).toFixed(2));

      this.db
        .prepare(
          `INSERT INTO bookings (id, user_id, event_id, tickets, total_price, booked_at, status)
           VALUES (?, ?, ?, ?, ?, ?, 'confirmed')`
        )
        .run(
          params.bookingId,
          params.userId,
          params.eventId,
          params.tickets,
          totalPrice,
          params.nowIso
        );

      return this.findJoinedById(params.bookingId)!;
    });

    return runBookingTx(input);
  }

  findByUserId(userId: string): BookingWithEvent[] {
    const rows = this.db
      .prepare(
        `SELECT
          b.id, b.user_id, b.event_id, b.tickets, b.total_price, b.booked_at, b.status,
          e.id AS e_id, e.event_code AS e_code, e.name AS e_name, e.venue AS e_venue,
          e.category AS e_category, e.date_time AS e_date_time,
          e.ticket_price AS e_ticket_price, e.seats_available AS e_seats_available,
          e.image_url AS e_image_url
        FROM bookings b
        INNER JOIN events e ON e.id = b.event_id
        WHERE b.user_id = ?
        ORDER BY datetime(b.booked_at) DESC`
      )
      .all(userId) as BookingJoinRow[];

    return rows.map((row) => this.mapRow(row));
  }

  cancelBookingAtomic(bookingId: string, userId: string, nowIso: string): BookingWithEvent {
    const runCancelTx = this.db.transaction(() => {
      const existing = this.findJoinedById(bookingId);
      if (!existing) {
        throw new NotFoundError('Booking not found');
      }

      if (existing.userId !== userId) {
        throw new ForbiddenError('Only the user who created this booking can cancel it');
      }

      if (existing.status === 'cancelled') {
        throw new ConflictError('This booking has already been cancelled');
      }

      if (new Date(existing.event.dateTime).getTime() <= new Date(nowIso).getTime()) {
        throw new ValidationError('Cannot cancel a booking after the event has started');
      }

      const updateBooking = this.db
        .prepare(`UPDATE bookings SET status = 'cancelled' WHERE id = ? AND status = 'confirmed'`)
        .run(bookingId);

      if (updateBooking.changes === 0) {
        throw new ConflictError('This booking has already been cancelled');
      }

      this.db
        .prepare(
          `UPDATE events
           SET seats_available = seats_available + ?, updated_at = ?
           WHERE id = ?`
        )
        .run(existing.tickets, nowIso, existing.eventId);

      return this.findJoinedById(bookingId)!;
    });

    return runCancelTx();
  }

  private findJoinedById(bookingId: string): BookingWithEvent | null {
    const row = this.db
      .prepare(
        `SELECT
          b.id, b.user_id, b.event_id, b.tickets, b.total_price, b.booked_at, b.status,
          e.id AS e_id, e.event_code AS e_code, e.name AS e_name, e.venue AS e_venue,
          e.category AS e_category, e.date_time AS e_date_time,
          e.ticket_price AS e_ticket_price, e.seats_available AS e_seats_available,
          e.image_url AS e_image_url
        FROM bookings b
        INNER JOIN events e ON e.id = b.event_id
        WHERE b.id = ?`
      )
      .get(bookingId) as BookingJoinRow | undefined;

    return row ? this.mapRow(row) : null;
  }

  private mapRow(row: BookingJoinRow): BookingWithEvent {
    return {
      id: row.id,
      userId: row.user_id,
      eventId: row.event_id,
      tickets: Number(row.tickets),
      totalPrice: Number(row.total_price),
      bookedAt: row.booked_at,
      status: row.status,
      event: {
        id: row.e_id,
        eventCode: row.e_code,
        name: row.e_name,
        venue: row.e_venue,
        category: row.e_category,
        dateTime: row.e_date_time,
        ticketPrice: Number(row.e_ticket_price),
        seatsAvailable: Number(row.e_seats_available),
        imageUrl: row.e_image_url
      }
    };
  }
}
