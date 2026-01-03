import { createWriteStream } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { pipeline } from 'node:stream/promises';
import { FastifyPluginAsync } from 'fastify';
import { config } from '../config.js';

const mediaRoutes: FastifyPluginAsync = async (app) => {
  app.post(
    '/',
    {
      onRequest: [app.authenticate]
    },
    async (request, reply) => {
      const file = await request.file();

      if (!file) {
        return reply.code(400).send({ message: 'No file uploaded' });
      }

      const extension = path.extname(file.filename);
      const filename = `${Date.now()}-${randomUUID()}${extension}`;
      const filepath = path.join(config.uploadsDir, filename);

      await pipeline(file.file, createWriteStream(filepath));

      return {
        url: `/media/${filename}`,
        filename,
        mimetype: file.mimetype
      };
    }
  );
};

export default mediaRoutes;
