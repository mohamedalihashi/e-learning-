import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { isProduction } from '../config/env';
import { logger } from '../lib/logger';

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
  }
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(404, 'NOT_FOUND', `Route not found: ${req.method} ${req.path}`));
}

export function errorHandler(error: unknown, req: Request, res: Response, _next: NextFunction): void {
  if (error instanceof ZodError) {
    res.status(422).json({
      ok: false,
      error: { code: 'VALIDATION_ERROR', message: 'Fadlan sax xogta aad dirtay.', details: error.flatten() },
      requestId: req.requestId ?? 'unknown'
    });
    return;
  }

  const appError =
    error instanceof AppError ? error : new AppError(500, 'INTERNAL_ERROR', 'Waxbaa khaldamay.');

  if (appError.statusCode >= 500) {
    logger.error({ err: error, requestId: req.requestId }, 'Unhandled API error');
  }

  res.status(appError.statusCode).json({
    ok: false,
    error: {
      code: appError.code,
      message: appError.message,
      details: isProduction ? undefined : appError.details
    },
    requestId: req.requestId ?? 'unknown'
  });
}
