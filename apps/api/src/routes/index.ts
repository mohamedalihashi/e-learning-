import { Router } from 'express';
import { adminRouter } from './admin.routes';
import { authRouter } from './auth.routes';
import { adminCourseRouter, courseRouter } from './course.routes';
import { healthRouter } from './health.routes';
import { enrollmentRouter, paymentRouter } from './payment.routes';

export const apiRouter = Router();

apiRouter.use(healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/courses', courseRouter);
apiRouter.use('/payments', paymentRouter);
apiRouter.use('/enrollments', enrollmentRouter);
apiRouter.use('/admin', adminRouter);
apiRouter.use('/admin', adminCourseRouter);
