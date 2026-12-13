export type UserRole = 'user' | 'admin';

export type EventCategory =
  | 'concert'
  | 'conference'
  | 'sports'
  | 'theatre'
  | 'cinema'
  | 'social';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface EventItem {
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

export type BookingStatus = 'confirmed' | 'cancelled';

export interface BookingItem {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: BookingStatus;
  event: {
    id: string;
    eventCode: string;
    name: string;
    venue: string;
    category: EventCategory;
    dateTime: string;
    ticketPrice: number;
    seatsAvailable: number;
    imageUrl: string;
  };
}

export interface EventSearchParams {
  q?: string;
  name?: string;
  venue?: string;
  category?: EventCategory | 'all';
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface EventFormValues {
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

export type NavTab = 'home' | 'explore' | 'bookings' | 'calendar' | 'admin';
