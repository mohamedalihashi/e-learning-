import { Router } from 'express';
import { sendOk } from '../http/responses';
import { prisma } from '../lib/prisma';

export const healthRouter = Router();

healthRouter.get('/health', (_req, res) => {
  sendOk(res, { status: 'ok' });
});

healthRouter.get('/ready', async (_req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    sendOk(res, { status: 'ready', database: 'ok' });
  } catch (error) {
    next(error);
  }
});
