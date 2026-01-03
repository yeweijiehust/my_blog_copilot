import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app.js';

let app: FastifyInstance;

beforeAll(async () => {
  app = buildApp();
  await app.ready();
});

afterAll(async () => {
  await app.close();
});

describe('auth routes', () => {
  it('rejects invalid password', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: {
        password: 'wrong'
      }
    });

    expect(response.statusCode).toBe(401);
  });

  it('returns a JWT for valid password', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: {
        password: 'test-password'
      }
    });

    expect(response.statusCode).toBe(200);
    const body = response.json() as { token: string };
    expect(body.token).toBeTypeOf('string');
    expect(body.token.length).toBeGreaterThan(10);
  });
});
