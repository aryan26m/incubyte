import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { AppDatabase } from './database.js';
import { SqliteUserRepository } from '../repositories/sqliteUserRepository.js';
import { SqliteEventRepository } from '../repositories/sqliteEventRepository.js';
import { EventService } from '../services/eventService.js';

export interface SeedConfig {
  adminEmail: string;
  adminPassword: string;
  demoUserEmail: string;
  demoUserPassword: string;
}

function futureAtHour(daysFromNow: number, hour: number, minute = 0): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysFromNow);
  date.setUTCHours(hour, minute, 0, 0);
  return date.toISOString();
}

/**
 * Seeds default demo accounts (Admin + User) and curated upcoming events
 * idempotently on first boot so the app is immediately explorable.
 */
export async function seedDatabase(db: AppDatabase, config: SeedConfig): Promise<void> {
  const userRepo = new SqliteUserRepository(db);
  const eventRepo = new SqliteEventRepository(db);
  const eventService = new EventService(eventRepo);

  const now = new Date().toISOString();

  if (!userRepo.findByEmail(config.adminEmail)) {
    const adminHash = await bcrypt.hash(config.adminPassword, 10);
    userRepo.create({
      id: crypto.randomUUID(),
      name: 'Alex Morgan (Admin)',
      email: config.adminEmail.toLowerCase(),
      passwordHash: adminHash,
      role: 'admin',
      createdAt: now
    });
  }

  if (!userRepo.findByEmail(config.demoUserEmail)) {
    const userHash = await bcrypt.hash(config.demoUserPassword, 10);
    userRepo.create({
      id: crypto.randomUUID(),
      name: 'Jordan Taylor',
      email: config.demoUserEmail.toLowerCase(),
      passwordHash: userHash,
      role: 'user',
      createdAt: now
    });
  }

  const existingEvents = eventRepo.findUpcoming(now, true);
  if (existingEvents.length > 0) {
    return;
  }

  const sampleEvents = [
    {
      eventCode: 'CONC-2026-01',
      name: 'Expo Paint & Coatings Live',
      venue: '4517 Washington Ave. Manchester',
      category: 'concert' as const,
      dateTime: futureAtHour(2, 15, 0),
      ticketPrice: 300,
      seatsAvailable: 140,
      hostName: 'Andrew Ainsley',
      doorsOpen: '2:30 PM',
      description:
        'A premier multi-stage live showcase blending immersive light architecture, synth acoustics, and industry exhibitions across five curated halls in Manchester.',
      imageUrl:
        'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80'
    },
    {
      eventCode: 'SPRT-2026-02',
      name: 'UCL Final: Real Madrid VS Liverpool',
      venue: '4517 Washington Ave. Manchester',
      category: 'sports' as const,
      dateTime: futureAtHour(4, 9, 0),
      ticketPrice: 24,
      seatsAvailable: 86,
      hostName: 'UEFA Fan Arena',
      doorsOpen: '8:15 AM',
      description:
        'Giant 4K LED stadium fan zone screening with live match commentary, surround sound atmosphere, and halftime interactive giveaways.',
      imageUrl:
        'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1200&q=80'
    },
    {
      eventCode: 'CINE-2026-03',
      name: 'Spider-Man: Into The Spider-Verse',
      venue: 'AMC Dolby Theatre, Manchester',
      category: 'cinema' as const,
      dateTime: futureAtHour(4, 13, 0),
      ticketPrice: 18,
      seatsAvailable: 42,
      hostName: 'CineVerse IMAX',
      doorsOpen: '12:30 PM',
      description:
        'Special Dolby Atmos anniversary screening followed by a visual-effects breakdown panel and limited-edition collector print.',
      imageUrl:
        'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1200&q=80'
    },
    {
      eventCode: 'SPRT-2026-04',
      name: 'Futsal Midnight Cup',
      venue: '4517 Washington Ave. Manchester',
      category: 'sports' as const,
      dateTime: futureAtHour(3, 19, 30),
      ticketPrice: 16,
      seatsAvailable: 34,
      hostName: 'Manchester Street League',
      doorsOpen: '7:00 PM',
      description:
        'Fast-paced 5v5 floodlit indoor futsal knockout featuring 12 regional teams, courtside DJ sets, and street food pop-ups.',
      imageUrl:
        'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80'
    },
    {
      eventCode: 'CONF-2026-05',
      name: 'AI & Distributed Systems Summit',
      venue: 'Manchester Central Convention Complex',
      category: 'conference' as const,
      dateTime: futureAtHour(6, 10, 0),
      ticketPrice: 149,
      seatsAvailable: 120,
      hostName: 'CraftTech Guild',
      doorsOpen: '9:00 AM',
      description:
        'Full-day engineering conference focused on TDD, resilient distributed architectures, and human-centered AI tooling.',
      imageUrl:
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80'
    },
    {
      eventCode: 'THTR-2026-06',
      name: 'Hamlet: Neon Noir Adaptation',
      venue: 'Royal Exchange Theatre, Manchester',
      category: 'theatre' as const,
      dateTime: futureAtHour(10, 19, 0),
      ticketPrice: 54,
      seatsAvailable: 18,
      hostName: 'Northern Stage Ensemble',
      doorsOpen: '6:15 PM',
      description:
        'A bold contemporary staging of Shakespeare in the round with live electronic score and dramatic chiaroscuro lighting.',
      imageUrl:
        'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80'
    },
    {
      eventCode: 'SOCL-2026-07',
      name: 'Founders & Creators Rooftop Social',
      venue: 'Spinningfields Sky Lounge, Manchester',
      category: 'social' as const,
      dateTime: futureAtHour(8, 18, 30),
      ticketPrice: 28,
      seatsAvailable: 55,
      hostName: 'NorthWest Builders Club',
      doorsOpen: '6:00 PM',
      description:
        'Evening rooftop networking for engineers, product designers, and indie founders with acoustic live sets and craft mocktails.',
      imageUrl:
        'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80'
    },
    {
      eventCode: 'CONC-2026-08',
      name: 'Afterhours Synthwave VIP (Sold Out)',
      venue: 'Warehouse Project, Depot Mayfield',
      category: 'concert' as const,
      dateTime: futureAtHour(5, 22, 0),
      ticketPrice: 95,
      seatsAvailable: 0,
      hostName: 'Mayfield Audio Collective',
      doorsOpen: '9:30 PM',
      description:
        'An intimate late-night analog synthesizer set inside Depot Mayfield. Currently sold out unless additional capacity is released by Admin.',
      imageUrl:
        'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80'
    }
  ];

  for (const event of sampleEvents) {
    eventService.createEvent(event);
  }
}
