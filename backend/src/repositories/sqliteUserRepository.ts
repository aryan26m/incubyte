import type { AppDatabase } from '../db/database.js';
import type { PublicUser, User, UserRole } from '../domain/types.js';
import type { CreateUserInput, IUserRepository } from './interfaces.js';

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  created_at: string;
}

export class SqliteUserRepository implements IUserRepository {
  constructor(private readonly db: AppDatabase) {}

  create(input: CreateUserInput): User {
    this.db
      .prepare(
        `INSERT INTO users (id, name, email, password_hash, role, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(input.id, input.name, input.email, input.passwordHash, input.role, input.createdAt);

    return { ...input };
  }

  findByEmail(email: string): User | null {
    const row = this.db
      .prepare('SELECT id, name, email, password_hash, role, created_at FROM users WHERE email = ?')
      .get(email.trim().toLowerCase()) as UserRow | undefined;

    return row ? this.mapRow(row) : null;
  }

  findById(id: string): User | null {
    const row = this.db
      .prepare('SELECT id, name, email, password_hash, role, created_at FROM users WHERE id = ?')
      .get(id) as UserRow | undefined;

    return row ? this.mapRow(row) : null;
  }

  toPublic(user: User): PublicUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt
    };
  }

  private mapRow(row: UserRow): User {
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      passwordHash: row.password_hash,
      role: row.role,
      createdAt: row.created_at
    };
  }
}
