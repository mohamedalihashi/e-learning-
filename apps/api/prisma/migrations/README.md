Prisma migrations belong in this directory.

Phase 1 defines the initial PostgreSQL schema in `../schema.prisma`. Generate the first SQL migration after `DATABASE_URL` points at a reachable PostgreSQL database:

```sh
npm --workspace @horseed/api run prisma:migrate -- --name init
```

This repository was scaffolded without a live database connection, so no provider-specific SQL was invented by hand.
