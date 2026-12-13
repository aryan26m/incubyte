import 'dotenv/config';

export interface EnvConfig {
  port: number;
  jwtSecret: string;
  jwtExpiresIn: string;
  databasePath: string;
  corsOrigin: string;
  adminEmail: string;
  adminPassword: string;
  demoUserEmail: string;
  demoUserPassword: string;
}

export function loadEnv(): EnvConfig {
  return {
    port: Number(process.env.PORT ?? 4000),
    jwtSecret: process.env.JWT_SECRET ?? 'eventify-dev-secret-change-me',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
    databasePath: process.env.DATABASE_PATH ?? './data/eventify.db',
    corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    adminEmail: process.env.ADMIN_EMAIL ?? 'admin@eventify.dev',
    adminPassword: process.env.ADMIN_PASSWORD ?? 'Admin@123',
    demoUserEmail: process.env.DEMO_USER_EMAIL ?? 'user@eventify.dev',
    demoUserPassword: process.env.DEMO_USER_PASSWORD ?? 'User@123'
  };
}
