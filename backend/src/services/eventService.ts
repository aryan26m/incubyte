import crypto from 'node:crypto';
import { ConflictError, NotFoundError, ValidationError } from '../domain/errors.js';
import type { EventCategory, EventRecord } from '../domain/types.js';
import type { IEventRepository, UpdateEventPatch } from '../repositories/interfaces.js';

export interface CreateEventDTO {
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
  description?: string;
  imageUrl?: string;
  hostName?: string;
  doorsOpen?: string;
}

export interface UpdateEventDTO {
  eventCode?: string;
  name?: string;
  venue?: string;
  category?: EventCategory;
  dateTime?: string;
  ticketPrice?: number;
  seatsAvailable?: number;
  description?: string;
  imageUrl?: string;
  hostName?: string;
  doorsOpen?: string;
}

export interface SearchEventsQuery {
  q?: string;
  name?: string;
  venue?: string;
  category?: EventCategory | 'all';
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
  includePast?: boolean;
}

const FALLBACK_EVENT_IMAGE =
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80';

const DEFAULT_CATEGORY_IMAGES: Record<string, string> = {
  concert:
    'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=1200&q=80',
  conference:
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
  sports:
    'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80',
  theatre:
    'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80',
  cinema:
    'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80',
  social:
    'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80'
};

export class EventService {
  constructor(private readonly eventRepository: IEventRepository) {}

  createEvent(dto: CreateEventDTO): EventRecord {
    const normalizedCode = dto.eventCode.trim().toUpperCase();
    const existing = this.eventRepository.findByCode(normalizedCode);
    if (existing) {
      throw new ConflictError(`Event code "${normalizedCode}" already exists`);
    }

    const now = new Date().toISOString();
    const isoDate = this.normalizeIsoDateTime(dto.dateTime);

    return this.eventRepository.create({
      id: crypto.randomUUID(),
      eventCode: normalizedCode,
      name: dto.name.trim(),
      venue: dto.venue.trim(),
      category: dto.category,
      dateTime: isoDate,
      ticketPrice: Number(dto.ticketPrice.toFixed(2)),
      seatsAvailable: dto.seatsAvailable,
      totalSeats: dto.seatsAvailable,
      description:
        dto.description?.trim() ||
        `Experience ${dto.name.trim()} live at ${dto.venue.trim()}. Doors open early for express ticket check-in.`,
      imageUrl: dto.imageUrl?.trim() || DEFAULT_CATEGORY_IMAGES[dto.category] || FALLBACK_EVENT_IMAGE,
      hostName: dto.hostName?.trim() || 'Eventify Curated Host',
      doorsOpen: dto.doorsOpen?.trim() || this.deriveDoorsOpen(isoDate),
      createdAt: now,
      updatedAt: now
    });
  }

  listUpcomingEvents(includePast = false): EventRecord[] {
    return this.eventRepository.findUpcoming(new Date().toISOString(), includePast);
  }

  getEventById(id: string): EventRecord {
    const event = this.eventRepository.findById(id);
    if (!event) {
      throw new NotFoundError('Event not found');
    }
    return event;
  }

  searchEvents(query: SearchEventsQuery): EventRecord[] {
    if (
      query.minPrice !== undefined &&
      query.maxPrice !== undefined &&
      query.minPrice > query.maxPrice
    ) {
      throw new ValidationError('minPrice cannot exceed maxPrice');
    }

    const normalizedStart = query.startDate ? this.normalizeRangeStart(query.startDate) : undefined;
    const normalizedEnd = query.endDate ? this.normalizeRangeEnd(query.endDate) : undefined;

    if (normalizedStart && normalizedEnd && new Date(normalizedStart) > new Date(normalizedEnd)) {
      throw new ValidationError('startDate cannot be later than endDate');
    }

    return this.eventRepository.search({
      q: query.q,
      name: query.name,
      venue: query.venue,
      category: query.category && query.category !== 'all' ? query.category : undefined,
      startDate: normalizedStart,
      endDate: normalizedEnd,
      minPrice: query.minPrice,
      maxPrice: query.maxPrice,
      includePast: query.includePast,
      nowIso: new Date().toISOString()
    });
  }

  updateEvent(id: string, dto: UpdateEventDTO): EventRecord {
    const existing = this.getEventById(id);

    let normalizedCode: string | undefined;
    if (dto.eventCode !== undefined) {
      normalizedCode = dto.eventCode.trim().toUpperCase();
      const collision = this.eventRepository.findByCode(normalizedCode);
      if (collision && collision.id !== id) {
        throw new ConflictError(`Event code "${normalizedCode}" already exists`);
      }
    }

    const patch: UpdateEventPatch = {
      eventCode: normalizedCode,
      name: dto.name?.trim(),
      venue: dto.venue?.trim(),
      category: dto.category,
      dateTime: dto.dateTime ? this.normalizeIsoDateTime(dto.dateTime) : undefined,
      ticketPrice: dto.ticketPrice !== undefined ? Number(dto.ticketPrice.toFixed(2)) : undefined,
      seatsAvailable: dto.seatsAvailable,
      totalSeats:
        dto.seatsAvailable !== undefined && dto.seatsAvailable > existing.totalSeats
          ? dto.seatsAvailable
          : undefined,
      description: dto.description?.trim(),
      imageUrl: dto.imageUrl?.trim(),
      hostName: dto.hostName?.trim(),
      doorsOpen: dto.doorsOpen?.trim(),
      updatedAt: new Date().toISOString()
    };

    const updated = this.eventRepository.update(id, patch);
    if (!updated) {
      throw new NotFoundError('Event not found');
    }
    return updated;
  }

  deleteEvent(id: string): void {
    const deleted = this.eventRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError('Event not found');
    }
  }

  private normalizeIsoDateTime(value: string): string {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      throw new ValidationError('Invalid event dateTime');
    }
    return parsed.toISOString();
  }

  private normalizeRangeStart(value: string): string {
    const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value.trim());
    return this.normalizeIsoDateTime(isDateOnly ? `${value.trim()}T00:00:00.000Z` : value);
  }

  private normalizeRangeEnd(value: string): string {
    const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value.trim());
    return this.normalizeIsoDateTime(isDateOnly ? `${value.trim()}T23:59:59.999Z` : value);
  }

  private deriveDoorsOpen(isoDate: string): string {
    const dt = new Date(isoDate);
    dt.setMinutes(dt.getMinutes() - 30);
    return dt.toISOString().slice(11, 16);
  }
}
