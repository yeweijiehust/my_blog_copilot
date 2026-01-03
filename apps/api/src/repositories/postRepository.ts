import { Post, Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { PostStatus } from '../types/post.js';

export type PostFilters = {
  search?: string;
  tag?: string;
  status?: PostStatus;
};

export async function listPosts(filters: PostFilters = {}): Promise<Post[]> {
  const where: Prisma.PostWhereInput = {};

  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search } },
      { summary: { contains: filters.search } },
      { content: { contains: filters.search } }
    ];
  }

  if (filters.tag) {
    where.tags = { contains: filters.tag };
  }

  if (filters.status) {
    where.status = filters.status;
  }

  return prisma.post.findMany({
    where,
    orderBy: [
      {
        publishedAt: 'desc'
      },
      {
        createdAt: 'desc'
      }
    ]
  });
}

export function getBySlug(slug: string) {
  return prisma.post.findUnique({
    where: { slug }
  });
}

export function getById(id: string) {
  return prisma.post.findUnique({
    where: { id }
  });
}

export function createPost(data: Prisma.PostCreateInput) {
  return prisma.post.create({ data });
}

export function updatePost(id: string, data: Prisma.PostUpdateInput) {
  return prisma.post.update({
    where: { id },
    data
  });
}

export function deletePost(id: string) {
  return prisma.post.delete({
    where: { id }
  });
}
