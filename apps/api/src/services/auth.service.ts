import argon2 from 'argon2';
import type { Request } from 'express';
import { addDays } from '../utils/date';
import { AppError } from '../http/errors';
import { createOpaqueToken, hashToken } from '../lib/crypto';
import { prisma } from '../lib/prisma';
import { signAccessToken } from './token.service';
import { env } from '../config/env';
import type { LoginInput, RegisterInput, ResetPasswordInput } from '@horseed/shared';

const genericAuthMessage = 'Email ama password sax ma aha.';

function publicUser(user: { id: string; name: string; email: string; role: string; emailVerifiedAt: Date | null }) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isEmailVerified: Boolean(user.emailVerifiedAt)
  };
}

async function createRefreshSession(userId: string, req: Request) {
  const refreshToken = createOpaqueToken();
  const session = await prisma.refreshSession.create({
    data: {
      userId,
      tokenHash: hashToken(refreshToken),
      expiresAt: addDays(new Date(), env.REFRESH_TOKEN_TTL_DAYS),
      userAgent: req.header('user-agent'),
      ipAddress: req.ip
    }
  });

  return { refreshToken, session };
}

export async function register(input: RegisterInput, req: Request) {
  const existingUser = await prisma.user.findUnique({ where: { email: input.email } });
  if (existingUser) {
    throw new AppError(409, 'EMAIL_UNAVAILABLE', 'Akoon ayaa horey ugu diiwaangashan emailkan.');
  }

  const passwordHash = await argon2.hash(input.password, { type: argon2.argon2id });
  const verificationToken = createOpaqueToken();
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      emailVerificationTokens: {
        create: {
          tokenHash: hashToken(verificationToken),
          expiresAt: addDays(new Date(), 2)
        }
      }
    }
  });

  const { refreshToken } = await createRefreshSession(user.id, req);
  return {
    user: publicUser(user),
    accessToken: signAccessToken(user),
    refreshToken,
    verificationToken
  };
}

export async function login(input: LoginInput, req: Request) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) {
    throw new AppError(401, 'INVALID_CREDENTIALS', genericAuthMessage);
  }

  const passwordOk = await argon2.verify(user.passwordHash, input.password);
  if (!passwordOk) {
    throw new AppError(401, 'INVALID_CREDENTIALS', genericAuthMessage);
  }

  const { refreshToken } = await createRefreshSession(user.id, req);
  return { user: publicUser(user), accessToken: signAccessToken(user), refreshToken };
}

export async function refresh(refreshToken: string | undefined, req: Request) {
  if (!refreshToken) {
    throw new AppError(401, 'UNAUTHENTICATED', 'Fadlan gal akoonkaaga.');
  }

  const tokenHash = hashToken(refreshToken);
  const session = await prisma.refreshSession.findUnique({
    where: { tokenHash },
    include: { user: true }
  });

  if (!session || session.revokedAt || session.expiresAt <= new Date()) {
    throw new AppError(401, 'UNAUTHENTICATED', 'Fadlan mar kale gal.');
  }

  const nextRefreshToken = createOpaqueToken();
  const nextTokenHash = hashToken(nextRefreshToken);
  await prisma.$transaction([
    prisma.refreshSession.update({
      where: { id: session.id },
      data: { revokedAt: new Date(), lastUsedAt: new Date(), replacedByTokenHash: nextTokenHash }
    }),
    prisma.refreshSession.create({
      data: {
        userId: session.userId,
        tokenHash: nextTokenHash,
        expiresAt: addDays(new Date(), env.REFRESH_TOKEN_TTL_DAYS),
        userAgent: req.header('user-agent'),
        ipAddress: req.ip
      }
    })
  ]);

  return { user: publicUser(session.user), accessToken: signAccessToken(session.user), refreshToken: nextRefreshToken };
}

export async function logout(refreshToken: string | undefined) {
  if (!refreshToken) {
    return;
  }
  await prisma.refreshSession.updateMany({
    where: { tokenHash: hashToken(refreshToken), revokedAt: null },
    data: { revokedAt: new Date() }
  });
}

export async function verifyEmail(token: string) {
  const tokenHash = hashToken(token);
  const record = await prisma.emailVerificationToken.findUnique({ where: { tokenHash } });
  if (!record || record.usedAt || record.expiresAt <= new Date()) {
    throw new AppError(400, 'INVALID_TOKEN', 'Token-kan ma shaqaynayo ama wuu dhacay.');
  }

  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { emailVerifiedAt: new Date() } }),
    prisma.emailVerificationToken.update({ where: { id: record.id }, data: { usedAt: new Date() } })
  ]);
}

export async function requestPasswordReset(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return { resetToken: undefined };
  }

  const resetToken = createOpaqueToken();
  await prisma.passwordResetToken.create({
    data: { userId: user.id, tokenHash: hashToken(resetToken), expiresAt: addDays(new Date(), 1) }
  });
  return { resetToken };
}

export async function resetPassword(input: ResetPasswordInput) {
  const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hashToken(input.token) } });
  if (!record || record.usedAt || record.expiresAt <= new Date()) {
    throw new AppError(400, 'INVALID_TOKEN', 'Token-kan ma shaqaynayo ama wuu dhacay.');
  }

  const passwordHash = await argon2.hash(input.password, { type: argon2.argon2id });
  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { passwordHash } }),
    prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    prisma.refreshSession.updateMany({ where: { userId: record.userId, revokedAt: null }, data: { revokedAt: new Date() } })
  ]);
}
