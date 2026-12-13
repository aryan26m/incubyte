import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import jwt from 'jsonwebtoken';
import { AuthService } from '../../src/services/authService.js';
import { SqliteUserRepository } from '../../src/repositories/sqliteUserRepository.js';
import { ConflictError, UnauthorizedError } from '../../src/domain/errors.js';
import { createTempDatabase, type TempDbHandle } from '../helpers/testContext.js';

describe('AuthService (Unit)', () => {
  let dbHandle: TempDbHandle;
  let userRepo: SqliteUserRepository;
  let authService: AuthService;
  const jwtSecret = 'unit-test-secret';

  beforeEach(() => {
    dbHandle = createTempDatabase();
    userRepo = new SqliteUserRepository(dbHandle.db);
    authService = new AuthService(userRepo, jwtSecret, '1h');
  });

  afterEach(() => {
    dbHandle.cleanup();
  });

  it('registers a user, hashes their password, and issues a signed JWT', async () => {
    const result = await authService.register({
      name: 'Alice Vance',
      email: 'Alice@Example.com',
      password: 'Password123'
    });

    expect(result.user.id).toBeTruthy();
    expect(result.user.name).toBe('Alice Vance');
    expect(result.user.email).toBe('alice@example.com');
    expect(result.user.role).toBe('user');
    expect((result.user as unknown as Record<string, unknown>).passwordHash).toBeUndefined();

    const stored = userRepo.findByEmail('alice@example.com');
    expect(stored).not.toBeNull();
    expect(stored?.passwordHash).not.toBe('Password123');

    const decoded = jwt.verify(result.token, jwtSecret) as jwt.JwtPayload;
    expect(decoded.sub).toBe(result.user.id);
    expect(decoded.role).toBe('user');
  });

  it('rejects duplicate email registration case-insensitively', async () => {
    await authService.register({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'Password123'
    });

    await expect(
      authService.register({
        name: 'Alice Duplicate',
        email: 'ALICE@example.com',
        password: 'Password123'
      })
    ).rejects.toThrow(ConflictError);
  });

  it('logs in an existing user with valid credentials', async () => {
    await authService.register({
      name: 'Bob Builder',
      email: 'bob@example.com',
      password: 'SecretPassword1'
    });

    const result = await authService.login({
      email: 'BOB@example.com',
      password: 'SecretPassword1'
    });

    expect(result.user.email).toBe('bob@example.com');
    expect(result.token).toBeTruthy();
  });

  it('throws UnauthorizedError on invalid password or unknown email', async () => {
    await authService.register({
      name: 'Charlie',
      email: 'charlie@example.com',
      password: 'CorrectPassword1'
    });

    await expect(
      authService.login({ email: 'charlie@example.com', password: 'WrongPassword' })
    ).rejects.toThrow(UnauthorizedError);

    await expect(
      authService.login({ email: 'nobody@example.com', password: 'CorrectPassword1' })
    ).rejects.toThrow(UnauthorizedError);
  });
});
