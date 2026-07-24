import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema
} from '@horseed/shared';
import { validateBody } from '../http/validate';
import { sendCreated, sendOk } from '../http/responses';
import {
  login,
  logout,
  refresh,
  register,
  requestPasswordReset,
  resetPassword,
  verifyEmail
} from '../services/auth.service';
import { clearRefreshCookie, refreshCookieName, setRefreshCookie } from '../http/cookies';
import { requireAuth } from '../middleware/auth';
import { prisma } from '../lib/prisma';

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false
});

authRouter.post('/register', authLimiter, validateBody(registerSchema), async (req, res, next) => {
  try {
    const result = await register(req.body, req);
    setRefreshCookie(res, result.refreshToken);
    sendCreated(res, {
      user: result.user,
      accessToken: result.accessToken,
      verificationToken: process.env.NODE_ENV === 'production' ? undefined : result.verificationToken
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/login', authLimiter, validateBody(loginSchema), async (req, res, next) => {
  try {
    const result = await login(req.body, req);
    setRefreshCookie(res, result.refreshToken);
    sendOk(res, { user: result.user, accessToken: result.accessToken });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/refresh', authLimiter, async (req, res, next) => {
  try {
    const result = await refresh(req.cookies[refreshCookieName], req);
    setRefreshCookie(res, result.refreshToken);
    sendOk(res, { user: result.user, accessToken: result.accessToken });
  } catch (error) {
    clearRefreshCookie(res);
    next(error);
  }
});

authRouter.post('/logout', async (req, res, next) => {
  try {
    await logout(req.cookies[refreshCookieName]);
    clearRefreshCookie(res);
    sendOk(res, { message: 'Waad ka baxday akoonka.' });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/verify-email', authLimiter, validateBody(verifyEmailSchema), async (req, res, next) => {
  try {
    await verifyEmail(req.body.token);
    sendOk(res, { message: 'Emailka waa la xaqiijiyay.' });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/forgot-password', authLimiter, validateBody(forgotPasswordSchema), async (req, res, next) => {
  try {
    const result = await requestPasswordReset(req.body.email);
    sendOk(res, {
      message: 'Haddii emailku jiro, tilmaamaha dib-u-dejinta waa la dirayaa.',
      resetToken: process.env.NODE_ENV === 'production' ? undefined : result.resetToken
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/reset-password', authLimiter, validateBody(resetPasswordSchema), async (req, res, next) => {
  try {
    await resetPassword(req.body);
    sendOk(res, { message: 'Password-ka waa la beddelay. Fadlan mar kale gal.' });
  } catch (error) {
    next(error);
  }
});

authRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    if (!req.user) {
      return;
    }
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: req.user.id },
      select: { id: true, name: true, email: true, role: true, emailVerifiedAt: true }
    });
    sendOk(res, { ...user, isEmailVerified: Boolean(user.emailVerifiedAt) });
  } catch (error) {
    next(error);
  }
});
