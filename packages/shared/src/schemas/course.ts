import { z } from 'zod';
import { courseLevels } from '../constants';

export const courseSortOptions = ['newest', 'popular', 'price-low', 'price-high', 'title'] as const;

export const courseCatalogQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(80).optional(),
  level: z.enum(courseLevels).optional(),
  price: z.enum(['free', 'paid']).optional(),
  sort: z.enum(courseSortOptions).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(48).default(12)
});

export const courseSlugParamSchema = z.object({
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
});

export const courseIdParamSchema = z.object({
  id: z.string().cuid()
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(500).optional()
});

export const courseInputSchema = z.object({
  categoryId: z.preprocess((value) => (value === '' ? null : value), z.string().cuid().optional().nullable()),
  title: z.string().trim().min(4).max(160),
  slug: z.string().trim().min(4).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  shortDescription: z.string().trim().min(20).max(260),
  fullDescription: z.string().trim().min(40).max(5000),
  thumbnailUrl: z.preprocess((value) => (value === '' ? null : value), z.string().url().optional().nullable()),
  previewVideoUrl: z.preprocess((value) => (value === '' ? null : value), z.string().url().optional().nullable()),
  priceMinor: z.coerce.number().int().min(0),
  discountPriceMinor: z.preprocess((value) => (value === '' ? null : value), z.coerce.number().int().min(0).optional().nullable()),
  currency: z.string().trim().length(3).default('USD'),
  level: z.enum(courseLevels),
  language: z.string().trim().min(2).max(12).default('so'),
  durationMinutes: z.coerce.number().int().min(0).default(0),
  requirements: z.array(z.string().trim().min(1).max(160)).max(20).default([]),
  outcomes: z.array(z.string().trim().min(1).max(160)).max(20).default([]),
  isDraft: z.boolean().default(true),
  isFeatured: z.boolean().default(false)
});

export const courseUpdateSchema = courseInputSchema.partial().refine((value) => Object.keys(value).length > 0, {
  message: 'At least one field must be provided.'
});

export type CourseCatalogQuery = z.infer<typeof courseCatalogQuerySchema>;
export type CategoryInput = z.infer<typeof categoryInputSchema>;
export type CourseInput = z.infer<typeof courseInputSchema>;
export type CourseUpdateInput = z.infer<typeof courseUpdateSchema>;
