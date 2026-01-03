import { Post, Prisma } from '@prisma/client';
import { z } from 'zod';
import * as postRepository from '../repositories/postRepository.js';
import { POST_STATUSES, PostStatus } from '../types/post.js';

export type BlogPost = Omit<Post, 'tags'> & { tags: string[] };

const tagsSchema = z
  .array(z.string().trim().min(1).max(24))
  .max(10)
  .default([]);

const optionalDateSchema = z
  .preprocess((value) => {
    if (value === undefined || value === null || value === '') {
      return undefined;
    }

    if (value instanceof Date) {
      return value;
    }

    const parsed = new Date(String(value));
    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
  }, z.date().optional());

const basePostSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters long'),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug can only contain lowercase letters, numbers, and dashes')
    .min(3)
    .max(96)
    .optional(),
  summary: z.string().max(280).nullable().optional(),
  content: z.string().min(1),
  tags: tagsSchema,
  coverImage: z.string().url().optional(),
  status: z.enum(POST_STATUSES).default('draft'),
  publishedAt: optionalDateSchema
});

const createPostSchema = basePostSchema;
const updatePostSchema = basePostSchema.partial();

const listFiltersSchema = z.object({
  search: z.string().optional(),
  tag: z.string().optional(),
  status: z.enum(POST_STATUSES).optional()
});

export type PostFilters = z.infer<typeof listFiltersSchema>;

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);

const serializeTags = (tags?: string[]) =>
  (tags ?? [])
    .map((tag) => tag.trim())
    .filter(Boolean)
    .join(',');

const deserializeTags = (tags: string | null) =>
  tags
    ? tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean)
    : [];

const toDomain = (post: Post): BlogPost => ({
  ...post,
  tags: deserializeTags(post.tags)
});

const toCreateInput = (data: z.infer<typeof createPostSchema>): Prisma.PostCreateInput => {
  const slug = data.slug ?? slugify(data.title);
  const publishedAt = data.status === 'published' ? data.publishedAt ?? new Date() : null;

  return {
    title: data.title,
    slug,
    summary: data.summary ?? null,
    content: data.content,
    tags: serializeTags(data.tags),
    coverImage: data.coverImage,
    status: data.status,
    publishedAt
  };
};

const toUpdateInput = (data: z.infer<typeof updatePostSchema>): Prisma.PostUpdateInput => {
  const update: Prisma.PostUpdateInput = {};

  if (data.title !== undefined) update.title = data.title;
  if (data.slug !== undefined) update.slug = data.slug;
  if (data.summary !== undefined) update.summary = data.summary;
  if (data.content !== undefined) update.content = data.content;
  if (data.tags !== undefined) update.tags = serializeTags(data.tags);
  if (data.coverImage !== undefined) update.coverImage = data.coverImage;
  if (data.status !== undefined) {
    update.status = data.status;
    update.publishedAt = data.status === 'published' ? data.publishedAt ?? new Date() : null;
  } else if (data.publishedAt !== undefined) {
    update.publishedAt = data.publishedAt;
  }

  if (data.publishedAt !== undefined && data.status === undefined) {
    update.publishedAt = data.publishedAt ?? null;
  }

  return update;
};

export async function listPosts(input: PostFilters = {}) {
  const filters = listFiltersSchema.parse(input ?? {});
  const posts = await postRepository.listPosts(filters);
  return posts.map(toDomain);
}

export async function getPostBySlug(slug: string) {
  const post = await postRepository.getBySlug(slug);
  return post ? toDomain(post) : null;
}

export async function createPost(payload: unknown) {
  const data = createPostSchema.parse(payload);
  const created = await postRepository.createPost(toCreateInput(data));
  return toDomain(created);
}

export async function updatePost(id: string, payload: unknown) {
  const data = updatePostSchema.parse(payload);

  try {
    const updated = await postRepository.updatePost(id, toUpdateInput(data));
    return toDomain(updated);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      return null;
    }
    throw error;
  }
}

export async function deletePost(id: string) {
  try {
    await postRepository.deletePost(id);
    return true;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      return false;
    }
    throw error;
  }
}
