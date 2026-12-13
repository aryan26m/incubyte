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

export const createEventSchema = z.preprocess(
  preprocessEventPayload,
  z.object({
    eventCode: z.string().trim().min(2, 'Event code is required').max(40),
    name: z.string().trim().min(2, 'Event name is required').max(150),
    venue: z.string().trim().min(2, 'Venue is required').max(200),
    category: z.preprocess(
      (v) => (typeof v === 'string' ? v.trim().toLowerCase() : v),
      z.enum(EVENT_CATEGORIES)
    ),
    dateTime: z.string().refine((val) => !Number.isNaN(new Date(val).getTime()), {
      message: 'dateTime must be a valid ISO date/time'
    }),
    ticketPrice: z.coerce.number().finite().min(0, 'Ticket price must be non-negative'),
    seatsAvailable: z.coerce
      .number()
      .int('Seats available must be a whole integer')
      .min(0, 'Seats available cannot be negative'),
    description: z.string().max(2000).optional(),
    imageUrl: z.string().url('imageUrl must be a valid URL').or(z.literal('')).optional(),
    hostName: z.string().max(120).optional(),
    doorsOpen: z.string().max(40).optional()
  })
);

export const updateEventSchema = z.preprocess(
  preprocessEventPayload,
  z
    .object({
      eventCode: z.string().trim().min(2).max(40).optional(),
      name: z.string().trim().min(2).max(150).optional(),
      venue: z.string().trim().min(2).max(200).optional(),
      category: z
        .preprocess(
          (v) => (typeof v === 'string' ? v.trim().toLowerCase() : v),
          z.enum(EVENT_CATEGORIES)
        )
        .optional(),
      dateTime: z
        .string()
        .refine((val) => !Number.isNaN(new Date(val).getTime()), {
          message: 'dateTime must be a valid ISO date/time'
        })
        .optional(),
      ticketPrice: z.coerce.number().finite().min(0).optional(),
      seatsAvailable: z.coerce
        .number()
        .int('Seats available must be a whole integer')
        .min(0)
        .optional(),
      description: z.string().max(2000).optional(),
      imageUrl: z.string().url().or(z.literal('')).optional(),
      hostName: z.string().max(120).optional(),
      doorsOpen: z.string().max(40).optional()
    })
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
      z.enum([...EVENT_CATEGORIES, 'all'])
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
