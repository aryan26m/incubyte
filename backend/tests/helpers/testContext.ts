import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import type { Express } from 'express';
import { createDatabase, type AppDatabase } from '../../src/db/database.js';
import { SqliteUserRepository } from '../../src/repositories/sqliteUserRepository.js';

export interface TempDbHandle {
  db: AppDatabase;
  dbPath: string;
  cleanup: () => void;
}

export interface AuthTokens {
  userToken: string;
  userId: string;
  adminToken: string;
  adminId: string;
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

/**
 * Seeds one regular user and one admin user and returns valid JWT tokens
 * obtained via the real login/register endpoints.
 */
export async function seedTestUsers(app: Express, db: AppDatabase): Promise<AuthTokens> {
  const userRes = await request(app).post('/api/auth/register').send({
    name: 'Standard User',
    email: 'user@test.dev',
    password: 'Password123'
  });

  const userRepo = new SqliteUserRepository(db);
  const passwordHash = await bcrypt.hash('AdminPass123', 10);
  const adminId = crypto.randomUUID();
  userRepo.create({
    id: adminId,
    name: 'Admin User',
    email: 'admin@test.dev',
    passwordHash,
    role: 'admin',
    createdAt: new Date().toISOString()
  });

  const adminRes = await request(app).post('/api/auth/login').send({
    email: 'admin@test.dev',
    password: 'AdminPass123'
  });

  return {
    userToken: userRes.body.token,
    userId: userRes.body.user.id,
    adminToken: adminRes.body.token,
    adminId
  };
}

export function futureIso(daysFromNow: number): string {
  return new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();
}

export function pastIso(daysAgo: number): string {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
}
