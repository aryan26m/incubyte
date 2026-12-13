import { z } from 'zod';

export const EVENT_CATEGORIES = [
  'concert',
  'conference',
  'sports',
  'theatre',
  'cinema',
  'social'
] as const;

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Please provide a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128)
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address'),
  password: z.string().min(1, 'Password is required')
});

const categoryField = z.preprocess(
  (v) => (typeof v === 'string' ? v.trim().toLowerCase() : v),
  z.string().min(2, 'Category must be at least 2 characters').max(50)
);

const isoDateTimeField = z
  .string()
  .refine((val) => !Number.isNaN(new Date(val).getTime()), {
    message: 'dateTime must be a valid ISO date/time'
  });

const eventBaseFields = {
  eventCode: z.string().trim().min(2, 'Event code is required').max(40),
  name: z.string().trim().min(2, 'Event name is required').max(150),
  venue: z.string().trim().min(2, 'Venue is required').max(200),
  category: categoryField,
  dateTime: isoDateTimeField,
  ticketPrice: z.coerce.number().finite().min(0, 'Ticket price must be non-negative'),
  seatsAvailable: z.coerce
    .number()
    .int('Seats available must be a whole integer')
    .min(0, 'Seats available cannot be negative'),
  description: z.string().max(2000).optional(),
  imageUrl: z.string().url('imageUrl must be a valid URL').or(z.literal('')).optional(),
  hostName: z.string().max(120).optional(),
  doorsOpen: z.string().max(40).optional()
};

function preprocessEventPayload(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw;
  const obj = raw as Record<string, unknown>;
  return {
    ...obj,
    eventCode: obj.eventCode ?? obj.event_code,
    dateTime: obj.dateTime ?? obj.date_time,
    ticketPrice: obj.ticketPrice ?? obj.ticket_price,
    seatsAvailable: obj.seatsAvailable ?? obj.seats_available,
    imageUrl: obj.imageUrl ?? obj.image_url,
    hostName: obj.hostName ?? obj.host_name,
    doorsOpen: obj.doorsOpen ?? obj.doors_open
  };
}

export const createEventSchema = z.preprocess(preprocessEventPayload, z.object(eventBaseFields));

export const updateEventSchema = z.preprocess(
  preprocessEventPayload,
  z
    .object(eventBaseFields)
    .partial()
    .refine((data) => Object.values(data).some((v) => v !== undefined), {
      message: 'At least one field must be provided for update'
    })
);

export const searchEventsSchema = z.object({
  q: z.string().trim().optional(),
  name: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  category: z
    .preprocess(
      (v) => (typeof v === 'string' ? v.trim().toLowerCase() : v),
      z.string().min(1).max(50)
    )
    .optional(),
  startDate: z.string().trim().optional(),
  endDate: z.string().trim().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  includePast: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional()
});

export const bookTicketsSchema = z.object({
  tickets: z
    .number({
      required_error: 'tickets is required',
      invalid_type_error: 'tickets must be a whole number'
    })
    .int('tickets must be a whole number of at least 1')
    .min(1, 'tickets must be a whole number of at least 1')
});

export const addSeatsSchema = z.object({
  seats: z
    .number({
      required_error: 'seats is required',
      invalid_type_error: 'seats must be a whole number'
    })
    .int('seats must be a whole number of at least 1')
    .min(1, 'seats must be a whole number of at least 1')
});
