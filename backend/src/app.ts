import express, { type Express } from 'express';
import cors from 'cors';
import type { AppDatabase } from './db/database.js';
import { SqliteUserRepository } from './repositories/sqliteUserRepository.js';
import { SqliteEventRepository } from './repositories/sqliteEventRepository.js';
import { AuthService } from './services/authService.js';
import { EventService } from './services/eventService.js';
import { AuthController } from './controllers/authController.js';
import { EventController } from './controllers/eventController.js';
import { createAuthRouter } from './routes/authRoutes.js';
import { createEventRouter } from './routes/eventRoutes.js';
import { createAuthMiddleware, requireAdmin } from './middleware/authMiddleware.js';
import { errorHandler } from './middleware/errorHandler.js';

export interface AppOptions {
  db: AppDatabase;
  jwtSecret: string;
  jwtExpiresIn?: string;
  corsOrigin?: string;
}

export function createApp(options: AppOptions): Express {
  const app = express();

  app.use(
    cors({
      origin: options.corsOrigin ?? '*',
      credentials: true
    })
  );
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'eventify-api' });
  });

  const userRepository = new SqliteUserRepository(options.db);
  const eventRepository = new SqliteEventRepository(options.db);

  const authService = new AuthService(
    userRepository,
    options.jwtSecret,
    options.jwtExpiresIn ?? '7d'
  );
  const eventService = new EventService(eventRepository);

  const authenticate = createAuthMiddleware(authService);
  const authController = new AuthController(authService);
  const eventController = new EventController(eventService);

  app.use('/api/auth', createAuthRouter(authController, authenticate));
  app.use('/api/events', createEventRouter(eventController, authenticate, requireAdmin));

  app.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
  });

  app.use(errorHandler);
  return app;
}
