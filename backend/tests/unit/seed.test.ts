import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { seedDatabase } from '../../src/db/seed.js';
import { SqliteUserRepository } from '../../src/repositories/sqliteUserRepository.js';
import { SqliteEventRepository } from '../../src/repositories/sqliteEventRepository.js';
import { createTempDatabase, type TempDbHandle } from '../helpers/testContext.js';

describe('seedDatabase (Unit)', () => {
  let dbHandle: TempDbHandle;

  beforeEach(() => {
    dbHandle = createTempDatabase();
  });

  afterEach(() => {
    dbHandle.cleanup();
  });

  it('seeds admin, demo user, and upcoming events idempotently', async () => {
    const config = {
      adminEmail: 'admin@eventify.dev',
      adminPassword: 'AdminPassword1',
      demoUserEmail: 'user@eventify.dev',
      demoUserPassword: 'UserPassword1'
    };

    await seedDatabase(dbHandle.db, config);
    await seedDatabase(dbHandle.db, config);

    const userRepo = new SqliteUserRepository(dbHandle.db);
    const eventRepo = new SqliteEventRepository(dbHandle.db);

    expect(userRepo.findByEmail('admin@eventify.dev')?.role).toBe('admin');
    expect(userRepo.findByEmail('user@eventify.dev')?.role).toBe('user');
    expect(eventRepo.findUpcoming(new Date().toISOString(), true)).toHaveLength(8);
  });
});
