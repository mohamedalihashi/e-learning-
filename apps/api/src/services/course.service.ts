import { Prisma, type CourseLevel } from '@prisma/client';
import type { CategoryInput, CourseCatalogQuery, CourseInput, CourseUpdateInput } from '@horseed/shared';
import { AppError } from '../http/errors';
import { prisma } from '../lib/prisma';

const courseListSelect = {
  id: true,
  title: true,
  slug: true,
  shortDescription: true,
  thumbnailUrl: true,
  priceMinor: true,
  discountPriceMinor: true,
  currency: true,
  level: true,
  language: true,
  durationMinutes: true,
  isFeatured: true,
  createdAt: true,
  category: { select: { id: true, name: true, slug: true } },
  _count: { select: { enrollments: true, reviews: true } }
} satisfies Prisma.CourseSelect;

function catalogWhere(query: CourseCatalogQuery): Prisma.CourseWhereInput {
  const where: Prisma.CourseWhereInput = { isDraft: false };

  if (query.q) {
    where.OR = [
      { title: { contains: query.q, mode: 'insensitive' } },
      { shortDescription: { contains: query.q, mode: 'insensitive' } },
      { fullDescription: { contains: query.q, mode: 'insensitive' } }
    ];
  }

  if (query.category) {
    where.category = { slug: query.category };
  }

  if (query.level) {
    where.level = query.level as CourseLevel;
  }

  if (query.price === 'free') {
    where.priceMinor = 0;
  }

  if (query.price === 'paid') {
    where.priceMinor = { gt: 0 };
  }

  return where;
}

function catalogOrderBy(sort: CourseCatalogQuery['sort']): Prisma.CourseOrderByWithRelationInput[] {
  switch (sort) {
    case 'popular':
      return [{ enrollments: { _count: 'desc' } }, { createdAt: 'desc' }];
    case 'price-low':
      return [{ discountPriceMinor: { sort: 'asc', nulls: 'last' } }, { priceMinor: 'asc' }];
    case 'price-high':
      return [{ discountPriceMinor: { sort: 'desc', nulls: 'last' } }, { priceMinor: 'desc' }];
    case 'title':
      return [{ title: 'asc' }];
    case 'newest':
    default:
      return [{ createdAt: 'desc' }];
  }
}

export async function listPublishedCourses(query: CourseCatalogQuery) {
  const where = catalogWhere(query);
  const skip = (query.page - 1) * query.pageSize;
  const [items, total] = await prisma.$transaction([
    prisma.course.findMany({
      where,
      select: courseListSelect,
      orderBy: catalogOrderBy(query.sort),
      skip,
      take: query.pageSize
    }),
    prisma.course.count({ where })
  ]);

  return {
    items,
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      pageCount: Math.ceil(total / query.pageSize)
    }
  };
}

export async function getPublishedCourseBySlug(slug: string) {
  const course = await prisma.course.findFirst({
    where: { slug, isDraft: false },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      sections: {
        orderBy: { position: 'asc' },
        select: {
          id: true,
          title: true,
          position: true,
          lessons: {
            orderBy: { position: 'asc' },
            select: {
              id: true,
              title: true,
              slug: true,
              type: true,
              position: true,
              durationSeconds: true,
              isFreePreview: true
            }
          }
        }
      },
      reviews: {
        where: { status: 'APPROVED' },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { id: true, rating: true, body: true, createdAt: true, user: { select: { name: true } } }
      },
      _count: { select: { enrollments: true, reviews: true } }
    }
  });

  if (!course) {
    throw new AppError(404, 'COURSE_NOT_FOUND', 'Koorsadan lama helin.');
  }

  return course;
}

export async function listCategories() {
  return prisma.category.findMany({
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      _count: { select: { courses: true } }
    }
  });
}

export async function createCategory(input: CategoryInput, actorId: string, ipAddress?: string) {
  const category = await prisma.category.create({ data: input });
  await audit(actorId, 'category.create', 'Category', category.id, ipAddress);
  return category;
}

export async function updateCategory(id: string, input: Partial<CategoryInput>, actorId: string, ipAddress?: string) {
  const category = await prisma.category.update({ where: { id }, data: input });
  await audit(actorId, 'category.update', 'Category', category.id, ipAddress);
  return category;
}

export async function deleteCategory(id: string, actorId: string, ipAddress?: string) {
  await prisma.category.delete({ where: { id } });
  await audit(actorId, 'category.delete', 'Category', id, ipAddress);
}

export async function listAdminCourses(query: CourseCatalogQuery) {
  const where = catalogWhere({ ...query, price: query.price });
  delete where.isDraft;
  const skip = (query.page - 1) * query.pageSize;
  const [items, total] = await prisma.$transaction([
    prisma.course.findMany({
      where,
      select: { ...courseListSelect, isDraft: true },
      orderBy: catalogOrderBy(query.sort),
      skip,
      take: query.pageSize
    }),
    prisma.course.count({ where })
  ]);
  return {
    items,
    pagination: { page: query.page, pageSize: query.pageSize, total, pageCount: Math.ceil(total / query.pageSize) }
  };
}

export async function getAdminCourseById(id: string) {
  return prisma.course.findUniqueOrThrow({
    where: { id },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      sections: {
        orderBy: { position: 'asc' },
        select: {
          id: true,
          title: true,
          position: true,
          lessons: {
            orderBy: { position: 'asc' },
            select: {
              id: true,
              title: true,
              slug: true,
              type: true,
              position: true,
              durationSeconds: true,
              isFreePreview: true
            }
          }
        }
      },
      reviews: {
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { id: true, rating: true, body: true, createdAt: true, user: { select: { name: true } } }
      },
      _count: { select: { enrollments: true, reviews: true } }
    }
  });
}

export async function createCourse(input: CourseInput, actorId: string, ipAddress?: string) {
  const course = await prisma.course.create({ data: input });
  await audit(actorId, 'course.create', 'Course', course.id, ipAddress);
  return course;
}

export async function updateCourse(id: string, input: CourseUpdateInput, actorId: string, ipAddress?: string) {
  const course = await prisma.course.update({ where: { id }, data: input });
  await audit(actorId, 'course.update', 'Course', course.id, ipAddress);
  return course;
}

export async function deleteCourse(id: string, actorId: string, ipAddress?: string) {
  await prisma.course.delete({ where: { id } });
  await audit(actorId, 'course.delete', 'Course', id, ipAddress);
}

async function audit(actorId: string, action: string, entity: string, entityId: string, ipAddress?: string) {
  await prisma.auditLog.create({
    data: {
      actorId,
      action,
      entity,
      entityId,
      ipAddress
    }
  });
}
