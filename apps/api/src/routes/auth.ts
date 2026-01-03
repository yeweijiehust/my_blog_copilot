import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { config } from '../config.js';

const loginSchema = z.object({
  password: z.string().min(1, 'Password is required')
});

const authRoutes: FastifyPluginAsync = async (app) => {
  app.post('/login', async (request, reply) => {
    const { password } = loginSchema.parse(request.body);

    if (password !== config.adminPassword) {
      return reply.code(401).send({ message: 'Invalid password' });
    }

    const token = app.jwt.sign({ role: 'admin' }, { expiresIn: '8h' });

    return { token };
  });
};

export default authRoutes;
