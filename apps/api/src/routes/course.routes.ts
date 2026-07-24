import { Router } from 'express';
import { Role } from '@prisma/client';
import {
  categoryInputSchema,
  type CourseCatalogQuery,
  courseCatalogQuerySchema,
  courseIdParamSchema,
  courseInputSchema,
  courseSlugParamSchema,
  courseUpdateSchema
} from '@horseed/shared';
import { sendCreated, sendOk } from '../http/responses';
import { validateBody } from '../http/validate';
import { validateParams, validateQuery } from '../http/validate-query';
import { requireAuth, requireRole } from '../middleware/auth';
import {
  createCategory,
  createCourse,
  deleteCategory,
  deleteCourse,
  getAdminCourseById,
  getPublishedCourseBySlug,
  listAdminCourses,
  listCategories,
  listPublishedCourses,
  updateCategory,
  updateCourse
} from '../services/course.service';

export const courseRouter = Router();
export const adminCourseRouter = Router();

courseRouter.get('/categories', async (_req, res, next) => {
  try {
    sendOk(res, await listCategories());
  } catch (error) {
    next(error);
  }
});

courseRouter.get('/', validateQuery(courseCatalogQuerySchema), async (req, res, next) => {
  try {
    sendOk(res, await listPublishedCourses(req.query as unknown as CourseCatalogQuery));
  } catch (error) {
    next(error);
  }
});

courseRouter.get('/:slug', validateParams(courseSlugParamSchema), async (req, res, next) => {
  try {
    sendOk(res, await getPublishedCourseBySlug(req.params.slug));
  } catch (error) {
    next(error);
  }
});

adminCourseRouter.use(requireAuth, requireRole(Role.ADMIN));

adminCourseRouter.get('/courses', validateQuery(courseCatalogQuerySchema), async (req, res, next) => {
  try {
    sendOk(res, await listAdminCourses(req.query as unknown as CourseCatalogQuery));
  } catch (error) {
    next(error);
  }
});

adminCourseRouter.get('/courses/:id', validateParams(courseIdParamSchema), async (req, res, next) => {
  try {
    sendOk(res, await getAdminCourseById(req.params.id));
  } catch (error) {
    next(error);
  }
});

adminCourseRouter.post('/courses', validateBody(courseInputSchema), async (req, res, next) => {
  try {
    sendCreated(res, await createCourse(req.body, req.user!.id, req.ip));
  } catch (error) {
    next(error);
  }
});

adminCourseRouter.patch('/courses/:id', validateParams(courseIdParamSchema), validateBody(courseUpdateSchema), async (req, res, next) => {
  try {
    sendOk(res, await updateCourse(req.params.id, req.body, req.user!.id, req.ip));
  } catch (error) {
    next(error);
  }
});

adminCourseRouter.delete('/courses/:id', validateParams(courseIdParamSchema), async (req, res, next) => {
  try {
    await deleteCourse(req.params.id, req.user!.id, req.ip);
    sendOk(res, { message: 'Course deleted.' });
  } catch (error) {
    next(error);
  }
});

adminCourseRouter.post('/categories', validateBody(categoryInputSchema), async (req, res, next) => {
  try {
    sendCreated(res, await createCategory(req.body, req.user!.id, req.ip));
  } catch (error) {
    next(error);
  }
});

adminCourseRouter.patch('/categories/:id', validateParams(courseIdParamSchema), validateBody(categoryInputSchema.partial()), async (req, res, next) => {
  try {
    sendOk(res, await updateCategory(req.params.id, req.body, req.user!.id, req.ip));
  } catch (error) {
    next(error);
  }
});

adminCourseRouter.delete('/categories/:id', validateParams(courseIdParamSchema), async (req, res, next) => {
  try {
    await deleteCategory(req.params.id, req.user!.id, req.ip);
    sendOk(res, { message: 'Category deleted.' });
  } catch (error) {
    next(error);
  }
});
