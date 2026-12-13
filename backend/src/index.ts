import { loadEnv } from './config/env.js';
import { createDatabase } from './db/database.js';
import { seedDatabase } from './db/seed.js';
import { createApp } from './app.js';

async function main(): Promise<void> {
  const env = loadEnv();
  const db = createDatabase(env.databasePath);

  await seedDatabase(db, {
    adminEmail: env.adminEmail,
    adminPassword: env.adminPassword,
    demoUserEmail: env.demoUserEmail,
    demoUserPassword: env.demoUserPassword
  });

  const app = createApp({
    db,
    jwtSecret: env.jwtSecret,
    jwtExpiresIn: env.jwtExpiresIn,
    corsOrigin: env.corsOrigin
  });

  app.listen(env.port, () => {
    console.log(`Eventify API running on http://localhost:${env.port} (DB: ${env.databasePath})`);
  });
}

main().catch((err) => {
  console.error('Failed to start Eventify server:', err);
  process.exit(1);
});
