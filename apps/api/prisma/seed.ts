import { PrismaClient, Role } from '@prisma/client';
import argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await argon2.hash('AdminDemo123', { type: argon2.argon2id });
  const studentPasswordHash = await argon2.hash('StudentDemo123', { type: argon2.argon2id });

  await prisma.user.upsert({
    where: { email: 'admin@horseed.local' },
    update: {},
    create: {
      name: 'Horseed Admin',
      email: 'admin@horseed.local',
      role: Role.ADMIN,
      emailVerifiedAt: new Date(),
      passwordHash
    }
  });

  await prisma.user.upsert({
    where: { email: 'student@horseed.local' },
    update: {},
    create: {
      name: 'Demo Student',
      email: 'student@horseed.local',
      role: Role.STUDENT,
      emailVerifiedAt: new Date(),
      passwordHash: studentPasswordHash
    }
  });

  const category = await prisma.category.upsert({
    where: { slug: 'technology' },
    update: {},
    create: {
      name: 'Technology',
      slug: 'technology',
      description: 'Koorsooyin farsamo iyo xirfado dhijitaal ah.'
    }
  });

  await prisma.course.upsert({
    where: { slug: 'web-development-foundations' },
    update: {},
    create: {
      categoryId: category.id,
      title: 'Web Development Foundations',
      slug: 'web-development-foundations',
      shortDescription: 'Bar HTML, CSS, JavaScript, iyo hab-fikirka dhisidda web app.',
      fullDescription: 'Koorsadan hordhaca ah waxay ardayga siinaysaa saldhig adag oo web development ah.',
      priceMinor: 2500,
      currency: 'USD',
      level: 'BEGINNER',
      language: 'so',
      durationMinutes: 420,
      requirements: ['Computer', 'Internet', 'Rabitaan waxbarasho'],
      outcomes: ['Dhis bog responsive ah', 'Faham JavaScript aasaasi ah'],
      isDraft: false,
      isFeatured: true,
      sections: {
        create: [
          {
            title: 'Bilowga Web-ka',
            position: 1,
            lessons: {
              create: [
                {
                  title: 'Sida internet-ku u shaqeeyo',
                  slug: 'sida-internetku-u-shaqeeyo',
                  type: 'VIDEO',
                  position: 1,
                  durationSeconds: 480,
                  isFreePreview: true
                },
                {
                  title: 'HTML structure',
                  slug: 'html-structure',
                  type: 'TEXT',
                  position: 2,
                  durationSeconds: 600
                }
              ]
            }
          },
          {
            title: 'CSS iyo Responsive Design',
            position: 2,
            lessons: {
              create: [
                {
                  title: 'Layouts casri ah',
                  slug: 'layouts-casri-ah',
                  type: 'VIDEO',
                  position: 1,
                  durationSeconds: 720
                }
              ]
            }
          }
        ]
      }
    }
  });
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
