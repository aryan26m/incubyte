import type { AppDatabase } from '../db/database.js';
import type { EventCategory, EventRecord } from '../domain/types.js';
import type {
  CreateEventInput,
  EventSearchFilters,
  IEventRepository,
  UpdateEventPatch
} from './interfaces.js';

interface EventRow {
  id: string;
  event_code: string;
  name: string;
  venue: string;
  category: EventCategory;
  date_time: string;
  ticket_price: number;
  seats_available: number;
  total_seats: number;
  description: string;
  image_url: string;
  host_name: string;
  doors_open: string;
  created_at: string;
  updated_at: string;
}

export class SqliteEventRepository implements IEventRepository {
  constructor(private readonly db: AppDatabase) {}

  create(input: CreateEventInput): EventRecord {
    this.db
      .prepare(
        `INSERT INTO events (
          id, event_code, name, venue, category, date_time,
          ticket_price, seats_available, total_seats,
          description, image_url, host_name, doors_open,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.eventCode,
        input.name,
        input.venue,
        input.category,
        input.dateTime,
        input.ticketPrice,
        input.seatsAvailable,
        input.totalSeats,
        input.description,
        input.imageUrl,
        input.hostName,
        input.doorsOpen,
        input.createdAt,
        input.updatedAt
      );

    return { ...input };
  }

  findById(id: string): EventRecord | null {
    const row = this.db
      .prepare('SELECT * FROM events WHERE id = ?')
      .get(id) as EventRow | undefined;
    return row ? this.mapRow(row) : null;
  }

  findByCode(eventCode: string): EventRecord | null {
    const row = this.db
      .prepare('SELECT * FROM events WHERE event_code = ?')
      .get(eventCode.trim()) as EventRow | undefined;
    return row ? this.mapRow(row) : null;
  }

  findUpcoming(nowIso: string, includePast = false): EventRecord[] {
    const query = includePast
      ? 'SELECT * FROM events ORDER BY datetime(date_time) ASC'
      : 'SELECT * FROM events WHERE datetime(date_time) > datetime(?) ORDER BY datetime(date_time) ASC';
    const rows = (includePast
      ? this.db.prepare(query).all()
      : this.db.prepare(query).all(nowIso)) as EventRow[];

    return rows.map((row) => this.mapRow(row));
  }

  search(filters: EventSearchFilters): EventRecord[] {
    const clauses: string[] = [];
    const params: unknown[] = [];

    if (!filters.includePast) {
      clauses.push('datetime(date_time) > datetime(?)');
      params.push(filters.nowIso);
    }

    if (filters.q) {
      const pattern = `%${filters.q.trim()}%`;
      clauses.push('(LOWER(name) LIKE LOWER(?) OR LOWER(venue) LIKE LOWER(?) OR LOWER(event_code) LIKE LOWER(?))');
      params.push(pattern, pattern, pattern);
    }

    if (filters.name) {
      clauses.push('LOWER(name) LIKE LOWER(?)');
      params.push(`%${filters.name.trim()}%`);
    }

    if (filters.venue) {
      clauses.push('LOWER(venue) LIKE LOWER(?)');
      params.push(`%${filters.venue.trim()}%`);
    }

    if (filters.category) {
      clauses.push('LOWER(category) = LOWER(?)');
      params.push(filters.category.trim());
    }

    if (filters.startDate) {
      clauses.push('datetime(date_time) >= datetime(?)');
      params.push(filters.startDate);
    }

    if (filters.endDate) {
      clauses.push('datetime(date_time) <= datetime(?)');
      params.push(filters.endDate);
    }

    if (filters.minPrice !== undefined) {
      clauses.push('ticket_price >= ?');
      params.push(filters.minPrice);
    }

    if (filters.maxPrice !== undefined) {
      clauses.push('ticket_price <= ?');
      params.push(filters.maxPrice);
    }

    const whereClause = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = this.db
      .prepare(`SELECT * FROM events ${whereClause} ORDER BY datetime(date_time) ASC`)
      .all(...params) as EventRow[];

    return rows.map((row) => this.mapRow(row));
  }

  update(id: string, patch: UpdateEventPatch): EventRecord | null {
    const columnMap: Record<string, unknown> = {
      event_code: patch.eventCode,
      name: patch.name,
      venue: patch.venue,
      category: patch.category,
      date_time: patch.dateTime,
      ticket_price: patch.ticketPrice,
      seats_available: patch.seatsAvailable,
      total_seats: patch.totalSeats,
      description: patch.description,
      image_url: patch.imageUrl,
      host_name: patch.hostName,
      doors_open: patch.doorsOpen,
      updated_at: patch.updatedAt
    };

    const sets: string[] = [];
    const values: unknown[] = [];

    for (const [col, val] of Object.entries(columnMap)) {
      if (val !== undefined) {
        sets.push(`${col} = ?`);
        values.push(val);
      }
    }

    if (sets.length === 0) {
      return this.findById(id);
    }

    values.push(id);
    const info = this.db
      .prepare(`UPDATE events SET ${sets.join(', ')} WHERE id = ?`)
      .run(...values);

    return info.changes > 0 ? this.findById(id) : null;
  }

  delete(id: string): boolean {
    const info = this.db.prepare('DELETE FROM events WHERE id = ?').run(id);
    return info.changes > 0;
  }

  addSeats(id: string, seats: number, updatedAt: string): EventRecord | null {
    const info = this.db
      .prepare(
        `UPDATE events
         SET seats_available = seats_available + ?,
             total_seats = total_seats + ?,
             updated_at = ?
         WHERE id = ?`
      )
      .run(seats, seats, updatedAt, id);

    return info.changes > 0 ? this.findById(id) : null;
  }

  private mapRow(row: EventRow): EventRecord {
    return {
      id: row.id,
      eventCode: row.event_code,
      name: row.name,
      venue: row.venue,
      category: row.category,
      dateTime: row.date_time,
      ticketPrice: Number(row.ticket_price),
      seatsAvailable: Number(row.seats_available),
      totalSeats: Number(row.total_seats),
      description: row.description,
      imageUrl: row.image_url,
      hostName: row.host_name,
      doorsOpen: row.doors_open,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}
