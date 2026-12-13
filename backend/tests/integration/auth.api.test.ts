import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { createTempDatabase, type TempDbHandle } from '../helpers/testContext.js';
import type { Express } from 'express';

describe('Auth API (Integration)', () => {
  let dbHandle: TempDbHandle;
  let app: Express;

  beforeEach(() => {
    dbHandle = createTempDatabase();
    app = createApp({ db: dbHandle.db, jwtSecret: 'integration-test-secret' });
  });

  afterEach(() => {
    dbHandle.cleanup();
  });

  it('POST /api/auth/register creates a standard user and returns a JWT', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Maya Lin',
        email: 'maya@eventify.dev',
        password: 'StrongPassword1',
        role: 'admin' // privilege escalation attempt must be ignored
      });

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({
      name: 'Maya Lin',
      email: 'maya@eventify.dev',
      role: 'user'
    });
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('POST /api/auth/register validates required fields and rejects duplicates', async () => {
    const invalidRes = await request(app)
      .post('/api/auth/register')
      .send({ name: '', email: 'not-an-email', password: '123' });

    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.error).toBeTruthy();

    await request(app)
      .post('/api/auth/register')
      .send({ name: 'First', email: 'dup@eventify.dev', password: 'Password123' });

    const dupRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Second', email: 'DUP@eventify.dev', password: 'Password123' });

    expect(dupRes.status).toBe(409);
  });

  it('POST /api/auth/login authenticates valid users and rejects bad credentials', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Sam', email: 'sam@eventify.dev', password: 'Password123' });

    const okRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'sam@eventify.dev', password: 'Password123' });

    expect(okRes.status).toBe(200);
    expect(okRes.body.token).toBeTruthy();
    expect(okRes.body.user.email).toBe('sam@eventify.dev');

    const badRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'sam@eventify.dev', password: 'WrongPassword' });

    expect(badRes.status).toBe(401);
  });

  it('GET /api/auth/me requires a valid Bearer JWT', async () => {
    const unauth = await request(app).get('/api/auth/me');
    expect(unauth.status).toBe(401);

    const reg = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Nina', email: 'nina@eventify.dev', password: 'Password123' });

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${reg.body.token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe('nina@eventify.dev');
  });
});
