# Personal Blog Platform

Local-first blog stack with a React frontend and Fastify backend. Designed for a single author to manage posts, settings, and media entirely on their machine.

## Features

- **Typed API** – Fastify + Prisma (SQLite) with zod validation, JWT auth, and media uploads.
- **Admin workbench** – React/Vite SPA with TanStack Query, Markdown editor + live preview, file uploads, and stats.
- **Reader experience** – Public home + post pages consuming the same API.
- **Local-first defaults** – SQLite file DB, password-only auth, zero external dependencies.

## Prerequisites

- [Node.js 20+](https://nodejs.org/) (ships with `corepack`)
- [pnpm 8+](https://pnpm.io/) (`corepack enable` recommended)

## Setup

```bash
pnpm install

# Prepare the SQLite database and seed sample content
corepack pnpm --filter @blog/api db:push
corepack pnpm --filter @blog/api db:seed
```

Copy `.env.example` to `.env` inside `apps/api` and adjust if needed:

```bash
cd apps/api
cp .env.example .env
# edit ADMIN_PASSWORD / JWT_SECRET / UPLOAD_DIR optionally
```

## Running locally

Use separate terminals (or a process manager).

```bash
# API (Fastify on http://localhost:4000)
corepack pnpm --filter @blog/api dev

# Frontend (Vite dev server on http://localhost:5173)
corepack pnpm --filter @blog/web dev
```

The Vite dev server proxies `/api/*` requests to the Fastify server.

## Usage

1. Visit `http://localhost:5173/` for the public site.
2. Open the **Admin** link and enter the password defined in `apps/api/.env` (`ADMIN_PASSWORD`, default `admin`).
3. Use the editor to:
   - Create or update posts (title, slug, tags, Markdown body, publish/draft toggle).
   - Upload cover images/assets via `/api/media` (files stored to `UPLOAD_DIR`, default `apps/api/uploads`).
   - See live Markdown preview and post stats.
4. Reader pages refresh automatically as posts are published.

## Build scripts

```bash
# Type-check + bundle backend
corepack pnpm --filter @blog/api build

# Type-check + build frontend assets
corepack pnpm --filter @blog/web build

# API integration tests (auth + media flows)
corepack pnpm --filter @blog/api test
```

## Next steps

- Admin settings UI (site title, tagline, socials).
- Autosave drafts + recovery.
- Integration tests for auth/media flows.
