import type { Role } from '@prisma/client';

declare global {
  namespace Express {
    interface User {
      id: string;
      role: Role;
      email: string;
    }

    interface Request {
      user?: User;
      requestId?: string;
    }
  }
}

export {};
