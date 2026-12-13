import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createDatabase, type AppDatabase } from '../../src/db/database.js';

export interface TempDbHandle {
  db: AppDatabase;
  dbPath: string;
  cleanup: () => void;
}

/**
 * Creates an isolated file-backed SQLite database for tests so persistence
 * behavior matches production without touching dev data or relying on :memory:.
 */
export function createTempDatabase(): TempDbHandle {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eventify-test-'));
  const dbPath = path.join(dir, 'test.sqlite');
  const db = createDatabase(dbPath);

  return {
    db,
    dbPath,
    cleanup: () => {
      db.close();
      fs.rmSync(dir, { recursive: true, force: true });
    }
  };
}
