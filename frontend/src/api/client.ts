import type {
  BookingItem,
  EventFormValues,
  EventItem,
  EventSearchParams,
  User
} from '../types';

export function resolveApiBase(raw?: string): string {
  const trimmed = (raw ?? '').trim().replace(/\/+$/, '');
  if (!trimmed) return '/api';
  if (trimmed === '/api' || trimmed.endsWith('/api')) return trimmed;
  return `${trimmed}/api`;
}

const API_BASE = resolveApiBase(import.meta.env.VITE_API_URL);

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined)
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.error ?? `Request failed (${res.status})`, res.status);
  }
  return data as T;
}

export const apiClient = {
  register(payload: { name: string; email: string; password: string }) {
    return request<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  login(payload: { email: string; password: string }) {
    return request<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  getProfile(token: string) {
    return request<{ user: User }>('/auth/me', {}, token);
  },

  listUpcomingEvents(token: string, includePast = false) {
    const query = includePast ? '?includePast=true' : '';
    return request<{ events: EventItem[] }>(`/events${query}`, {}, token);
  },

  searchEvents(token: string, params: EventSearchParams) {
    const sp = new URLSearchParams();
    if (params.q?.trim()) sp.set('q', params.q.trim());
    if (params.name?.trim()) sp.set('name', params.name.trim());
    if (params.venue?.trim()) sp.set('venue', params.venue.trim());
    if (params.category && params.category !== 'all') sp.set('category', params.category);
    if (params.startDate) sp.set('startDate', params.startDate);
    if (params.endDate) sp.set('endDate', params.endDate);
    if (params.minPrice !== undefined && !Number.isNaN(params.minPrice)) {
      sp.set('minPrice', String(params.minPrice));
    }
    if (params.maxPrice !== undefined && !Number.isNaN(params.maxPrice)) {
      sp.set('maxPrice', String(params.maxPrice));
    }
    const qs = sp.toString();
    return request<{ events: EventItem[] }>(`/events/search${qs ? `?${qs}` : ''}`, {}, token);
  },

  createEvent(token: string, payload: EventFormValues) {
    return request<{ event: EventItem }>(
      '/events',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
  },

  updateEvent(token: string, id: string, payload: Partial<EventFormValues>) {
    return request<{ event: EventItem }>(
      `/events/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    );
  },

  deleteEvent(token: string, id: string) {
    return request<{ message: string }>(`/events/${id}`, { method: 'DELETE' }, token);
  },

  addSeats(token: string, eventId: string, seats: number) {
    return request<{ event: EventItem }>(
      `/events/${eventId}/add-seats`,
      { method: 'POST', body: JSON.stringify({ seats }) },
      token
    );
  },

  bookTickets(token: string, eventId: string, tickets: number) {
    return request<{ booking: BookingItem }>(
      `/events/${eventId}/book`,
      { method: 'POST', body: JSON.stringify({ tickets }) },
      token
    );
  },

  getMyBookings(token: string) {
    return request<{ bookings: BookingItem[] }>('/bookings/me', {}, token);
  },

  cancelBooking(token: string, bookingId: string) {
    return request<{ booking: BookingItem }>(
      `/bookings/${bookingId}/cancel`,
      { method: 'POST' },
      token
    );
  }
};
