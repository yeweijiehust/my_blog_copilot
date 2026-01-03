import fs from 'node:fs';
import path from 'node:path';

const uploadsDir = path.resolve(process.cwd(), 'tmp/test-uploads');

process.env.DATABASE_URL = process.env.DATABASE_URL ?? 'file:./prisma/test.db';
process.env.ADMIN_PASSWORD = 'test-password';
process.env.JWT_SECRET = 'vitest-secret';
process.env.UPLOAD_DIR = uploadsDir;

fs.mkdirSync(uploadsDir, { recursive: true });
