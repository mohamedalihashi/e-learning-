import { z } from 'zod';
import { paymentMethods } from '../constants';

export const checkoutSchema = z.object({
  courseId: z.string().cuid(),
  phoneNumber: z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    z
      .string()
      .trim()
      .min(7)
      .max(20)
      .regex(/^\+?[0-9][0-9\s-]*$/, 'Lambarka telefoonka waa khalad.')
      .optional()
  ),
  method: z.enum(paymentMethods).default('SANDBOX'),
  idempotencyKey: z.string().trim().min(8).max(80).optional()
});

export const courseEnrollmentParamSchema = z.object({
  courseId: z.string().cuid()
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
