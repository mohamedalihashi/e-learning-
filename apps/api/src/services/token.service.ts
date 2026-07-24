import type { User } from '@prisma/client';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export function signAccessToken(user: Pick<User, 'id' | 'role' | 'email'>): string {
  return jwt.sign({ role: user.role, email: user.email }, env.JWT_ACCESS_SECRET, {
    subject: user.id,
    expiresIn: env.ACCESS_TOKEN_TTL_SECONDS
  });
}
