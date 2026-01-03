# Personal Blog Platform — Progress Log (Steps 1-9)

This guide explains what was done so far and why, so newcomers can understand both the reasoning and the exact commands/files involved.

## Step 1 — Draft the Design Document
- **What we did**: Created `design.md` describing goals, key requirements, architecture, API surface, tooling, and the immediate action plan.
- **Why it matters**: A clear blueprint prevents rework; we know which tech (React, Fastify, SQLite, Tailwind) we’re using, what features to build, and how components interact.

## Step 2 — Establish the Monorepo Skeleton
- **What we did**: Added `apps/web`, `apps/api`, and `packages/ui`, each with a README to clarify purpose.
- **Why it matters**: Separating frontend, backend, and shared UI code keeps responsibility boundaries obvious and lets pnpm workspaces operate smoothly later.

## Step 3 — Initialize Workspace Tooling
- **What we did**: Added `pnpm-workspace.yaml`, root `package.json` with shared scripts, `tsconfig.base.json`, and `eslint.config.mjs`.
- **Why it matters**: Workspace-aware tooling gives consistent TypeScript settings, linting rules, and script aliases (`pnpm dev`, `pnpm build`) so every package behaves predictably.

## Step 4 — Scaffold Backend & Frontend Apps
- **Backend (`apps/api`)**:
  - Added Fastify + TypeScript setup (`src/app.ts`, `src/server.ts`), `package.json`, and `tsconfig`.
  - Implemented `/api/health` route, enabled CORS, and provided `dev`, `build`, `start`, `lint` scripts.
- **Frontend (`apps/web`)**:
  - Created Vite + React + TypeScript project with routing, a layout, placeholder pages, React Query client, styling, and API client pointing at `/api`.
  - Configured Vite proxy to talk to Fastify during local dev.
- **Why it matters**: Having runnable shells for both sides lets us iterate on features immediately (e.g., verifying the health endpoint from the React homepage) and ensures tooling (tsc, lint, Vite) already works together.

## Step 5 — Add Prisma + SQLite Data Layer
- **What we did**: Introduced Prisma schema/models, generated the client, configured `DATABASE_URL`, created a seed script, and added Prisma helpers (`src/lib/prisma.ts`).
- **Why it matters**: A typed data layer ensures Fastify routes persist content reliably, while SQLite keeps everything local and zero-maintenance.

## Step 6 — Implement API Repositories, Services, and Routes
- **What we did**: Built repository/service layers for posts/settings with zod validation, slug/tag helpers, plus Fastify routes for CRUD, including health + settings endpoints.
- **Why it matters**: Separating concerns (routes → services → repositories) keeps the API testable and ready for future adapters (e.g., Markdown files) while already delivering working JSON endpoints.

## Step 7 — Connect React Frontend to the API
- **What we did**: Extended the API client, wired TanStack Query hooks on Home/Post/Admin pages, displayed health/status indicators, post lists, details, and basic stats, and refreshed styling to highlight live data.
- **Why it matters**: Seeing real content flowing from Fastify into React confirms the contract early, guiding future UI work (editor, settings forms) and surfacing backend issues quickly.

## Step 8 — Secure Admin Workflows & Rich Editor
- **What we did**: Added JWT-based local auth (Fastify JWT + password login), protected write routes, introduced media uploads + static hosting, and implemented a React admin workbench with login, CRUD form, Markdown preview, and upload integration.
- **Why it matters**: We now have a full local CMS loop—authors can sign in, write, preview, upload assets, and publish without leaving localhost, ensuring future UX polish sits atop a working vertical slice.

## Step 9 — Settings UI, Autosave, and Integration Tests
- **What we did**: Added site-settings form + mutations, editor autosave with draft recovery, and Vitest auth/media integration tests documented in README.
- **Why it matters**: Branding tweaks now happen in-app, drafts survive refreshes, and automated tests guard the most sensitive flows (auth + uploads).

### Notes & Challenges
- Needed to refactor `AdminDashboard.tsx` after incremental edits corrupted the file order; rewriting the component from scratch restored proper default exports and resolved TypeScript build errors.
- Prisma on SQLite lacks native enums, so we pivoted to string status fields plus shared TypeScript consts for validation.
- Windows environment required adjusting Prisma CLI commands (`corepack pnpm --filter` plus direct `prisma db push`) because `pnpm` wasn’t on PATH inside subshells.

## Next Steps TODO
1. Build a media library viewer (list/delete assets) inside Admin.
2. Enhance the editor with Markdown toolbar, shortcuts, and autosave indicator.
3. Provide Docker/docker-compose plus deployment notes for optional remote hosting.
