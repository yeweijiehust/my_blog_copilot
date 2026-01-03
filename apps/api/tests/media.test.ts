import fs from 'node:fs';
import path from 'node:path';
import FormData from 'form-data';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app.js';

let app: FastifyInstance;

const login = async () => {
  const response = await app.inject({
    method: 'POST',
    url: '/api/auth/login',
    payload: {
      password: 'test-password'
    }
  });

  const body = response.json() as { token: string };
  return body.token;
};

beforeAll(async () => {
  app = buildApp();
  await app.ready();
});

afterAll(async () => {
  await app.close();
});

describe('media uploads', () => {
  it('requires authentication', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/media'
    });

    expect(response.statusCode).toBe(401);
  });

  it('accepts multipart uploads when authenticated', async () => {
    const token = await login();
    const form = new FormData();
    form.append('file', Buffer.from('hello world'), {
      filename: 'hello.txt',
      contentType: 'text/plain'
    });

    const response = await app.inject({
      method: 'POST',
      url: '/api/media',
      headers: {
        ...form.getHeaders(),
        authorization: `Bearer ${token}`
      },
      payload: form
    });

    expect(response.statusCode).toBe(200);
    const body = response.json() as { url: string; filename: string };
    expect(body.url).toMatch(/^\/media\//);

    const uploadDir = process.env.UPLOAD_DIR ?? path.resolve(process.cwd(), 'tmp/test-uploads');
    const uploadedFile = path.resolve(uploadDir, body.filename);
    expect(fs.existsSync(uploadedFile)).toBe(true);

    fs.rmSync(uploadedFile, { force: true });
  });
});
