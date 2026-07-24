import { Router } from 'express';
import { checkoutSchema, courseEnrollmentParamSchema } from '@horseed/shared';
import { sendCreated, sendOk } from '../http/responses';
import { validateBody } from '../http/validate';
import { validateParams } from '../http/validate-query';
import { requireAuth } from '../middleware/auth';
import { checkoutCourse, getEnrollmentForCourse, listMyEnrollments } from '../services/payment.service';

export const paymentRouter = Router();
export const enrollmentRouter = Router();

paymentRouter.post('/checkout', requireAuth, validateBody(checkoutSchema), async (req, res, next) => {
  try {
    const result = await checkoutCourse(req.user!.id, req.body, req.ip);
    if (result.alreadyEnrolled) {
      sendOk(res, result);
      return;
    }
    sendCreated(res, result);
  } catch (error) {
    next(error);
  }
});

enrollmentRouter.use(requireAuth);

enrollmentRouter.get('/me', async (req, res, next) => {
  try {
    sendOk(res, await listMyEnrollments(req.user!.id));
  } catch (error) {
    next(error);
  }
});

enrollmentRouter.get('/by-course/:courseId', validateParams(courseEnrollmentParamSchema), async (req, res, next) => {
  try {
    sendOk(res, await getEnrollmentForCourse(req.user!.id, req.params.courseId as string));
  } catch (error) {
    next(error);
  }
});
