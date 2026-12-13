import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { ConflictError, UnauthorizedError } from '../domain/errors.js';
import type { PublicUser, UserRole } from '../domain/types.js';
import type { IUserRepository } from '../repositories/interfaces.js';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: PublicUser;
}

export interface JwtClaims {
  sub: string;
  email: string;
  role: UserRole;
}

const SALT_ROUNDS = 10;

export class AuthService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly jwtSecret: string,
    private readonly jwtExpiresIn: string = '7d'
  ) {}

  async register(input: RegisterInput): Promise<AuthResponse> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const existing = this.userRepository.findByEmail(normalizedEmail);
    if (existing) {
      throw new ConflictError('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const createdUser = this.userRepository.create({
      id: crypto.randomUUID(),
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'user',
      createdAt: new Date().toISOString()
    });

    const publicUser = this.userRepository.toPublic(createdUser);
    return {
      token: this.signToken(publicUser),
      user: publicUser
    };
  }

  async login(input: LoginInput): Promise<AuthResponse> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const user = this.userRepository.findByEmail(normalizedEmail);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const passwordValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!passwordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const publicUser = this.userRepository.toPublic(user);
    return {
      token: this.signToken(publicUser),
      user: publicUser
    };
  }

  getProfile(userId: string): PublicUser {
    const user = this.userRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedError('User session is no longer valid');
    }
    return this.userRepository.toPublic(user);
  }

  verifyToken(token: string): JwtClaims {
    try {
      const payload = jwt.verify(token, this.jwtSecret) as jwt.JwtPayload;
      if (!payload.sub || !payload.email || !payload.role) {
        throw new UnauthorizedError('Invalid authentication token');
      }
      return {
        sub: String(payload.sub),
        email: String(payload.email),
        role: payload.role as UserRole
      };
    } catch {
      throw new UnauthorizedError('Invalid or expired authentication token');
    }
  }

  private signToken(user: PublicUser): string {
    const options: SignOptions = {
      expiresIn: this.jwtExpiresIn as SignOptions['expiresIn']
    };
    return jwt.sign(
      {
        sub: user.id,
        email: user.email,
        role: user.role
      },
      this.jwtSecret,
      options
    );
  }
}
