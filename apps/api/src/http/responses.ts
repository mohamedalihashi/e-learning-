import type { Response } from 'express';

export function sendOk<T>(res: Response, data: T, status = 200): void {
  res.status(status).json({ ok: true, data, requestId: res.req.requestId ?? 'unknown' });
}

export function sendCreated<T>(res: Response, data: T): void {
  sendOk(res, data, 201);
}
