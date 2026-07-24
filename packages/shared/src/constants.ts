export const APP_NAME = 'Horseed Academy';
export const APP_TAGLINE = 'Baro maanta, hormari mustaqbalkaaga';

export const roles = ['STUDENT', 'ADMIN'] as const;
export type Role = (typeof roles)[number];

export const courseLevels = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;
export type CourseLevel = (typeof courseLevels)[number];

export const paymentMethods = ['EVC_PLUS', 'ZAAD', 'SANDBOX'] as const;
export type PaymentMethod = (typeof paymentMethods)[number];

export const paymentStatuses = ['PENDING', 'SUCCESS', 'FAILED', 'CANCELLED', 'REFUNDED'] as const;
export type PaymentStatus = (typeof paymentStatuses)[number];

export const enrollmentStatuses = ['ACTIVE', 'COMPLETED', 'REFUNDED', 'CANCELLED'] as const;
export type EnrollmentStatus = (typeof enrollmentStatuses)[number];
