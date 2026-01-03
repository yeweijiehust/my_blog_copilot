import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import * as postService from '../services/postService.js';
import { POST_STATUSES } from '../types/post.js';

const listQuerySchema = z.object({
  q: z.string().optional(),
  tag: z.string().optional(),
  status: z.enum(POST_STATUSES).optional()
});

const slugParamsSchema = z.object({
  slug: z.string().min(1)
});

const idParamsSchema = z.object({
  id: z.string().min(1)
});

const postsRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async (request) => {
    const query = listQuerySchema.parse(request.query);
    return postService.listPosts({
      search: query.q,
      tag: query.tag,
      status: query.status
    });
  });

  app.get('/:slug', async (request, reply) => {
    const { slug } = slugParamsSchema.parse(request.params);
    const post = await postService.getPostBySlug(slug);

    if (!post) {
      return reply.code(404).send({ message: 'Post not found' });
    }

    return post;
  });

  app.post('/', { onRequest: [app.authenticate] }, async (request, reply) => {
    const created = await postService.createPost(request.body);
    reply.code(201);
    return created;
  });

  app.put('/:id', { onRequest: [app.authenticate] }, async (request, reply) => {
    const { id } = idParamsSchema.parse(request.params);
    const updated = await postService.updatePost(id, request.body);

    if (!updated) {
      return reply.code(404).send({ message: 'Post not found' });
    }

    return updated;
  });

  app.delete('/:id', { onRequest: [app.authenticate] }, async (request, reply) => {
    const { id } = idParamsSchema.parse(request.params);
    const deleted = await postService.deletePost(id);

    if (!deleted) {
      return reply.code(404).send({ message: 'Post not found' });
    }

    reply.code(204).send();
  });
};

export default postsRoutes;
