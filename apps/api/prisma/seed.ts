import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const now = new Date();

  await prisma.post.deleteMany();
  await prisma.setting.deleteMany();

  await prisma.setting.create({
    data: {
      siteTitle: 'Local Dev Blog',
      tagline: 'Thoughts on building tools that spark joy.',
      bioMarkdown: 'Hey there! I write about local-first tooling and DX experiments.',
      twitter: 'dev_author',
      github: 'dev-author'
    }
  });

  await prisma.post.createMany({
    data: [
      {
        title: 'Kickstarting a Local-First Blog',
        slug: 'kickstarting-local-first-blog',
        summary: 'Why building on your own machine is still the fastest way to experiment.',
        content:
          '## Getting started\n\nSpinning up Fastify and React locally lets you own the full stack.\n\n```ts\nconsole.log(\"hello blog\");\n```\n',
        tags: 'fastify,react,local-first',
        status: 'published',
        publishedAt: now
      },
      {
        title: 'Designing a Delightful Editor',
        slug: 'designing-delightful-editor',
        summary: 'A quick checklist for Markdown editors.',
        content:
          '- Live preview\n- Autosave\n- Easy image uploads\n\nWe will iterate on each item as the project matures.',
        tags: 'editor,productivity',
        status: 'draft'
      }
    ]
  });
}

main()
  .catch((error) => {
    console.error('Failed to seed database', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
