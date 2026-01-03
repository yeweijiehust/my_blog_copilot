import Fastify, { FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import fastifyJwt from "@fastify/jwt";
import multipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";
import postsRoutes from "./routes/posts.js";
import settingsRoutes from "./routes/settings.js";
import authRoutes from "./routes/auth.js";
import mediaRoutes from "./routes/media.js";
import { config } from "./config.js";

export function buildApp(): FastifyInstance {
  const app = Fastify({
    logger: true
  });

  app.register(cors, {
    origin: true,
    credentials: true
  });

  app.register(multipart);

  app.register(fastifyJwt, {
    secret: config.jwtSecret
  });

  app.decorate("authenticate", async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch {
      reply.code(401).send({ message: "Unauthorized" });
    }
  });

  app.register(fastifyStatic, {
    root: config.uploadsDir,
    prefix: "/media/",
    decorateReply: false
  });

  app.get("/api/health", async () => ({
    status: "ok",
    timestamp: new Date().toISOString()
  }));

  app.register(authRoutes, { prefix: "/api/auth" });
  app.register(postsRoutes, { prefix: "/api/posts" });
  app.register(settingsRoutes, { prefix: "/api/settings" });
  app.register(mediaRoutes, { prefix: "/api/media" });

  return app;
}
