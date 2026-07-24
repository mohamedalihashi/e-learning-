import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app';

describe('health routes', () => {
  it('returns a healthy response', async () => {
    const response = await request(createApp()).get('/api/v1/health');
    expect(response.status).toBe(200);
    expect(response.body.ok).toBe(true);
    expect(response.body.data.status).toBe('ok');
  });
});
