import { EnrollmentStatus, PaymentMethod, PaymentStatus, Prisma } from '@prisma/client';
import type { CheckoutInput } from '@horseed/shared';
import { AppError } from '../http/errors';
import { createOpaqueToken } from '../lib/crypto';
import { prisma } from '../lib/prisma';
import { getPaymentProvider } from '../providers/payment.provider';

const enrollmentSelect = {
  id: true,
  status: true,
  enrolledAt: true,
  completedAt: true,
  course: {
    select: {
      id: true,
      title: true,
      slug: true,
      thumbnailUrl: true,
      priceMinor: true,
      discountPriceMinor: true,
      currency: true
    }
  },
  payment: {
    select: {
      id: true,
      status: true,
      method: true,
      amountMinor: true,
      currency: true,
      providerReference: true
    }
  }
} satisfies Prisma.EnrollmentSelect;

export async function checkoutCourse(userId: string, input: CheckoutInput, ipAddress?: string) {
  const course = await prisma.course.findFirst({
    where: { id: input.courseId, isDraft: false }
  });

  if (!course) {
    throw new AppError(404, 'COURSE_NOT_FOUND', 'Koorsadan lama helin ama weli ma daabacna.');
  }

  const existingEnrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: course.id } },
    select: enrollmentSelect
  });

  if (existingEnrollment && existingEnrollment.status === EnrollmentStatus.ACTIVE) {
    return {
      alreadyEnrolled: true as const,
      enrollment: existingEnrollment,
      payment: existingEnrollment.payment
    };
  }

  if (existingEnrollment && existingEnrollment.status === EnrollmentStatus.COMPLETED) {
    throw new AppError(409, 'ALREADY_COMPLETED', 'Koorsadan hore ayaad u dhameysay.');
  }

  const amountMinor = course.discountPriceMinor ?? course.priceMinor;
  const method = input.method as PaymentMethod;
  const phoneNumber = normalizePhone(input.phoneNumber);

  if (amountMinor > 0 && !phoneNumber) {
    throw new AppError(422, 'PHONE_REQUIRED', 'Fadlan geli lambarka telefoonka lacag-bixinta.');
  }

  const idempotencyKey = input.idempotencyKey ?? createOpaqueToken(24);

  const existingPayment = await prisma.payment.findUnique({
    where: { idempotencyKey },
    include: { enrollment: { select: enrollmentSelect } }
  });

  if (existingPayment) {
    if (existingPayment.userId !== userId || existingPayment.courseId !== course.id) {
      throw new AppError(409, 'IDEMPOTENCY_CONFLICT', 'Furaha lacag-bixinta waa la isticmaalay.');
    }

    return {
      alreadyEnrolled: Boolean(existingPayment.enrollment),
      enrollment: existingPayment.enrollment,
      payment: summarizePayment(existingPayment)
    };
  }

  if (amountMinor === 0) {
    const enrollment = await prisma.$transaction(async (tx) => {
      const payment = await tx.payment.create({
        data: {
          userId,
          courseId: course.id,
          provider: 'free',
          method: PaymentMethod.SANDBOX,
          status: PaymentStatus.SUCCESS,
          amountMinor: 0,
          currency: course.currency,
          phoneNumber: phoneNumber ?? 'free',
          idempotencyKey,
          providerReference: `free_${idempotencyKey}`,
          sanitizedLog: { mode: 'free' }
        }
      });

      return tx.enrollment.upsert({
        where: { userId_courseId: { userId, courseId: course.id } },
        create: {
          userId,
          courseId: course.id,
          paymentId: payment.id,
          status: EnrollmentStatus.ACTIVE
        },
        update: {
          paymentId: payment.id,
          status: EnrollmentStatus.ACTIVE,
          enrolledAt: new Date(),
          completedAt: null
        },
        select: enrollmentSelect
      });
    });

    await audit(userId, 'enrollment.create', 'Enrollment', enrollment.id, ipAddress, {
      courseId: course.id,
      amountMinor: 0,
      method: 'FREE'
    });

    return {
      alreadyEnrolled: false as const,
      enrollment,
      payment: enrollment.payment
    };
  }

  const payment = await prisma.payment.create({
    data: {
      userId,
      courseId: course.id,
      provider: 'sandbox',
      method,
      status: PaymentStatus.PENDING,
      amountMinor,
      currency: course.currency,
      phoneNumber: phoneNumber!,
      idempotencyKey,
      sanitizedLog: { stage: 'created' }
    }
  });

  try {
    const provider = getPaymentProvider();
    const result = await provider.createPayment({
      userId,
      courseId: course.id,
      amountMinor,
      currency: course.currency,
      phoneNumber: phoneNumber!,
      method,
      idempotencyKey
    });

    if (result.status !== 'SUCCESS') {
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: mapProviderStatus(result.status),
          providerReference: result.providerReference,
          sanitizedLog: result.sanitizedPayload
        }
      });
      throw new AppError(402, 'PAYMENT_FAILED', 'Lacag-bixintu way fashilantay. Fadlan isku day mar kale.');
    }

    const enrollment = await prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.SUCCESS,
          providerReference: result.providerReference,
          sanitizedLog: result.sanitizedPayload
        }
      });

      return tx.enrollment.upsert({
        where: { userId_courseId: { userId, courseId: course.id } },
        create: {
          userId,
          courseId: course.id,
          paymentId: payment.id,
          status: EnrollmentStatus.ACTIVE
        },
        update: {
          paymentId: payment.id,
          status: EnrollmentStatus.ACTIVE,
          enrolledAt: new Date(),
          completedAt: null
        },
        select: enrollmentSelect
      });
    });

    await audit(userId, 'payment.success', 'Payment', payment.id, ipAddress, {
      courseId: course.id,
      amountMinor,
      method
    });
    await audit(userId, 'enrollment.create', 'Enrollment', enrollment.id, ipAddress, {
      courseId: course.id,
      paymentId: payment.id
    });

    return {
      alreadyEnrolled: false as const,
      enrollment,
      payment: enrollment.payment
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: PaymentStatus.FAILED,
        sanitizedLog: {
          stage: 'provider_error',
          message: error instanceof Error ? error.message : 'Unknown provider error'
        }
      }
    });

    throw new AppError(502, 'PAYMENT_PROVIDER_ERROR', 'Adeegga lacag-bixinta lama heli karo hadda.');
  }
}

export async function listMyEnrollments(userId: string) {
  return prisma.enrollment.findMany({
    where: {
      userId,
      status: { in: [EnrollmentStatus.ACTIVE, EnrollmentStatus.COMPLETED] }
    },
    select: enrollmentSelect,
    orderBy: { enrolledAt: 'desc' }
  });
}

export async function getEnrollmentForCourse(userId: string, courseId: string) {
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
    select: enrollmentSelect
  });

  return {
    enrolled: Boolean(
      enrollment &&
        (enrollment.status === EnrollmentStatus.ACTIVE || enrollment.status === EnrollmentStatus.COMPLETED)
    ),
    enrollment
  };
}

function normalizePhone(phoneNumber?: string): string | undefined {
  if (!phoneNumber) {
    return undefined;
  }
  const trimmed = phoneNumber.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function mapProviderStatus(status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELLED'): PaymentStatus {
  switch (status) {
    case 'SUCCESS':
      return PaymentStatus.SUCCESS;
    case 'FAILED':
      return PaymentStatus.FAILED;
    case 'CANCELLED':
      return PaymentStatus.CANCELLED;
    case 'PENDING':
    default:
      return PaymentStatus.PENDING;
  }
}

function summarizePayment(payment: {
  id: string;
  status: PaymentStatus;
  method: PaymentMethod;
  amountMinor: number;
  currency: string;
  providerReference: string | null;
}) {
  return {
    id: payment.id,
    status: payment.status,
    method: payment.method,
    amountMinor: payment.amountMinor,
    currency: payment.currency,
    providerReference: payment.providerReference
  };
}

async function audit(
  actorId: string,
  action: string,
  entity: string,
  entityId: string,
  ipAddress?: string,
  metadata?: Prisma.InputJsonValue
) {
  await prisma.auditLog.create({
    data: {
      actorId,
      action,
      entity,
      entityId,
      ipAddress,
      metadata
    }
  });
}
