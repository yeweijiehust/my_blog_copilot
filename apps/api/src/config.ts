import fs from 'node:fs';
import path from 'node:path';

const rootUploadsDir = process.env.UPLOAD_DIR
  ? path.resolve(process.cwd(), process.env.UPLOAD_DIR)
  : path.resolve(process.cwd(), 'uploads');

if (!fs.existsSync(rootUploadsDir)) {
  fs.mkdirSync(rootUploadsDir, { recursive: true });
}

// Temporary hardcoded password; replace with environment variable after debugging.
export const config = {
  adminPassword: 'root',
  jwtSecret: process.env.JWT_SECRET ?? 'local-dev-secret',
  uploadsDir: rootUploadsDir
};
