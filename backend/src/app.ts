import express, { type Express } from 'express';
import cors from 'cors';
import type { AppDatabase } from './db/database.js';
import { SqliteUserRepository } from './repositories/sqliteUserRepository.js';
import { AuthService } from './services/authService.js';
import { AuthController } from './controllers/authController.js';
import { createAuthRouter } from './routes/authRoutes.js';
import { createAuthMiddleware } from './middleware/authMiddleware.js';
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
  const authService = new AuthService(
    userRepository,
    options.jwtSecret,
    options.jwtExpiresIn ?? '7d'
  );
  const authenticate = createAuthMiddleware(authService);
  const authController = new AuthController(authService);

  app.use('/api/auth', createAuthRouter(authController, authenticate));

  app.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
  });

  app.use(errorHandler);
  return app;
}
