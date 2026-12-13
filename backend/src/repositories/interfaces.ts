import type { PublicUser, User, UserRole } from '../domain/types.js';

export interface CreateUserInput {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export interface IUserRepository {
  create(input: CreateUserInput): User;
  findByEmail(email: string): User | null;
  findById(id: string): User | null;
  toPublic(user: User): PublicUser;
}
