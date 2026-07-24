# Horseed Academy

Horseed Academy is a TypeScript-first PERN monorepo for a single-owner e-learning platform.

## Phase 1 Scope

- Monorepo setup with shared TypeScript configuration.
- Express API with security middleware, request IDs, health/readiness routes, error handling, and graceful shutdown.
- Prisma PostgreSQL schema for the core platform models.
- JWT access tokens and rotating refresh-token sessions stored in PostgreSQL.
- Registration, login, refresh, logout, email verification, forgot/reset password, profile, and admin-only smoke route.
- Vite React app with Tailwind, React Router, TanStack Query, React Hook Form, Zod, Somali-first copy, auth pages, and responsive base layout.

## Phase 2 Scope

- Public category and course APIs with search, sorting, category/level/price filters, and page pagination.
- Public course detail API with curriculum, preview lesson metadata, requirements, outcomes, reviews, and enrollment counts.
- Admin-only course and category CRUD endpoints protected by API RBAC and audit logging.
- Course catalog page with filters, search, pagination, skeletons, empty states, and error states.
- Course detail page with hero, curriculum, outcomes, requirements, reviews, and a Phase 3 checkout boundary.
- Admin course management page for create, update, delete, draft/published state, featured state, pricing, and category assignment.

## Phase 3 Scope

- Sandbox payment provider with idempotent checkout (`POST /payments/checkout`).
- Free-course enrollment path and paid sandbox path (EVC Plus / Zaad / Sandbox methods stored on Payment).
- Enrollment APIs: `GET /enrollments/me`, `GET /enrollments/by-course/:courseId`.
- Course detail checkout form for authenticated students, already-enrolled state, and login redirect with `?next=`.
- My Learning page listing active/completed enrollments.
- Demo student seed: `student@horseed.local` / `StudentDemo123`.

## Local Setup

1. Install Node.js 22 or newer.
2. Copy `.env.example` files:
   - `cp apps/api/.env.example apps/api/.env`
   - `cp apps/web/.env.example apps/web/.env`
3. Start local services:
   - `docker compose up -d`
4. Install dependencies:
   - `npm install`
   - On Windows PowerShell with script execution disabled, use `npm.cmd install`.
5. Generate Prisma client and migrate:
   - `npm run prisma:generate`
   - `npm run prisma:migrate`
6. Seed demo data:
   - `npm run prisma:seed`
7. Run the apps:
   - `npm run dev`

## Verification

- `npm run lint`
- `npm run typecheck`
- `npm run test`
- `npm run build`

## Provider Notes

WaafiPay, Cloudinary, email, and realtime provider details are intentionally kept behind interfaces and environment variables. Real WaafiPay integration is not implemented until official endpoint, signature, request, callback, and credential documentation is supplied.
