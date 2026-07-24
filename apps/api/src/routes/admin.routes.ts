import { Role } from '@prisma/client';
import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth';
import { sendOk } from '../http/responses';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole(Role.ADMIN));

adminRouter.get('/overview', (_req, res) => {
  sendOk(res, {
    message: 'Admin dashboard foundation is ready.',
    modules: ['users', 'courses', 'payments', 'enrollments', 'auditLogs']
  });
});
