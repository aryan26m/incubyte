import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { createTempDatabase, type TempDbHandle } from '../helpers/testContext.js';

describe('CORS Configuration (Integration)', () => {
  let dbHandle: TempDbHandle;

  beforeEach(() => {
    dbHandle = createTempDatabase();
  });

  afterEach(() => {
    dbHandle.cleanup();
  });

  it('allows comma-separated origins and strips trailing slashes', async () => {
    const app = createApp({
      db: dbHandle.db,
      jwtSecret: 'cors-test-secret',
      corsOrigin: 'http://localhost:5173/, https://eventify-demo.vercel.app/'
    });

    const allowedRes = await request(app)
      .get('/api/health')
      .set('Origin', 'https://eventify-demo.vercel.app');
    expect(allowedRes.status).toBe(200);
    expect(allowedRes.headers['access-control-allow-origin']).toBe(
      'https://eventify-demo.vercel.app'
    );

    const blockedRes = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil.example.com');
    expect(blockedRes.headers['access-control-allow-origin']).toBeUndefined();
  });
});
