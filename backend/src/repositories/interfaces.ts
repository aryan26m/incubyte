import type {
  BookingWithEvent,
  EventCategory,
  EventRecord,
  PublicUser,
  User,
  UserRole
} from '../domain/types.js';

export interface CreateUserInput {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export interface IUserRepository {
  create(input: CreateUserInput): User;
  findByEmail(email: string): User | null;
  findById(id: string): User | null;
  toPublic(user: User): PublicUser;
}

export interface CreateEventInput {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
  totalSeats: number;
  description: string;
  imageUrl: string;
  hostName: string;
  doorsOpen: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateEventPatch {
  eventCode?: string;
  name?: string;
  venue?: string;
  category?: EventCategory;
  dateTime?: string;
  ticketPrice?: number;
  seatsAvailable?: number;
  totalSeats?: number;
  description?: string;
  imageUrl?: string;
  hostName?: string;
  doorsOpen?: string;
  updatedAt: string;
}

export interface EventSearchFilters {
  q?: string;
  name?: string;
  venue?: string;
  category?: EventCategory;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
  includePast?: boolean;
  nowIso: string;
}

export interface IEventRepository {
  create(input: CreateEventInput): EventRecord;
  findById(id: string): EventRecord | null;
  findByCode(eventCode: string): EventRecord | null;
  findUpcoming(nowIso: string, includePast?: boolean): EventRecord[];
  search(filters: EventSearchFilters): EventRecord[];
  update(id: string, patch: UpdateEventPatch): EventRecord | null;
  delete(id: string): boolean;
  addSeats(id: string, seats: number, updatedAt: string): EventRecord | null;
}

export interface CreateBookingAtomicInput {
  bookingId: string;
  userId: string;
  eventId: string;
  tickets: number;
  nowIso: string;
}

export interface IBookingRepository {
  bookTicketsAtomic(input: CreateBookingAtomicInput): BookingWithEvent;
  findByUserId(userId: string): BookingWithEvent[];
  cancelBookingAtomic(bookingId: string, userId: string, nowIso: string): BookingWithEvent;
}
