# Personal Blog Platform — Design Document

## 1. Feasibility & Goals
- **Feasibility**: Building a local-only personal blog with a React (TypeScript) frontend and a Node.js + Fastify backend is straightforward. Fastify’s low overhead, first-class TypeScript support, and plugin ecosystem fit a lightweight content API, while React’s component model excels at rendering Markdown-driven blog content and admin tooling.
- **Primary Goal**: Provide a pleasant local authoring and browsing experience for a single user, with simple content management (create, edit, delete posts) and a polished reading interface.

## 2. Functional Requirements
1. **Content Management**
   - Create, edit, delete, and preview blog posts.
   - Posts support Markdown, metadata (title, slug, publish date, tags), cover image, and draft/published status.
2. **Presentation**
   - Home page listing posts with search and tag filtering.
   - Individual post page with TOC, reading progress, code block highlighting, dark/light themes.
3. **Author Experience**
   - Local login (simple password or .env token) to protect admin actions.
   - Live preview split view while editing.
4. **Platform Utilities**
   - Import/export posts as Markdown bundles.
   - Global settings (site title, bio, social links).

## 3. Non-Functional Requirements
- **Local-first**: Runs entirely on localhost without external services.
- **Performance**: Initial page under 1s on mid-tier laptop; API response <100 ms for CRUD.
- **Extensibility**: Modular data layer to swap between file-based storage and SQLite.
- **Reliability**: Autosave drafts, backend validation, and graceful error messaging.
- **Maintainability**: End-to-end TypeScript, ESLint + Prettier, clear module boundaries, Vitest/Jest and Playwright for tests.

## 4. Architecture Overview
```
React (Vite) SPA  <——REST/JSON——>  Fastify API  <——>  Data Layer (SQLite via Prisma OR Markdown files)
```
- **Frontend**: React + TypeScript + Vite, React Router for pages, Zustand or Redux Toolkit for global state, TanStack Query for data fetching/cache, Markdown rendering via `react-markdown` + plugins, styling via Tailwind CSS or CSS Modules.
- **Backend**: Fastify + TypeScript, zod for schema validation, Prisma (SQLite) for data persistence, `fastify-static` to serve media uploads, `fastify-auth` with simple password auth.
- **Data Storage**: Default to SQLite file for reliability; adapter pattern to allow alternative Markdown file storage if desired.
- **Communication**: RESTful JSON endpoints; future GraphQL optional.

## 5. API Surface (initial draft)
| Method | Route | Description |
| --- | --- | --- |
| GET | /api/posts | Paginated list with search/tag filters. |
| POST | /api/posts | Create post (requires auth). |
| GET | /api/posts/:slug | Fetch single post. |
| PUT | /api/posts/:id | Update post. |
| DELETE | /api/posts/:id | Delete post. |
| POST | /api/media | Upload cover images/assets. |
| GET | /api/settings | Fetch site settings. |
| PUT | /api/settings | Update settings. |
| POST | /api/auth/login | Obtain session token (Fastify session/JWT stored locally). |

## 6. Frontend Views & Flows
1. **Public**
   - Home / feed
   - Post detail with related posts + comments placeholder (optional future)
   - About page generated from settings
2. **Admin**
   - Dashboard (stats, quick actions)
   - Editor (form + Markdown preview + metadata panel)
   - Media library
   - Settings form

## 7. Backend Modules
- `server.ts`: Fastify bootstrap, plugin registration.
- `routes/posts.ts`, `routes/settings.ts`, `routes/auth.ts`.
- `services/postService.ts`: Business logic.
- `repositories/postRepository.ts`: Prisma abstraction (with interface `IPostRepository` to enable file-based adapter).
- `lib/auth.ts`: Password hashing (argon2) and session/JWT helpers.
- `lib/markdown.ts`: Markdown parsing for generating excerpts/TOC if needed on server.

## 8. Data Models (Prisma/TypeScript)
```ts
Post {
  id: string;
  title: string;
  slug: string (unique);
  content: string;
  summary: string;
  tags: string[];
  coverImage?: string;
  status: 'draft' | 'published';
  publishedAt?: Date;
  updatedAt: Date;
  createdAt: Date;
}

Settings {
  id: string;
  siteTitle: string;
  tagline?: string;
  bioMarkdown?: string;
  social: { twitter?: string; github?: string; ... };
}
```

## 9. Tooling & Developer Experience
- **Package management**: pnpm (fast, workspace-ready).
- **Lint/format**: ESLint (flat config) + Prettier + stylelint (if CSS).
- **Type checking**: `tsc --noEmit` for both packages (frontend + backend).
- **Testing**: Vitest for unit/integration (frontend/back), Playwright/Cypress for e2e editor flow.
- **Scripts**:
  - `pnpm dev`: concurrently start Fastify (`tsx watch src/server.ts`) and Vite.
  - `pnpm build`: `pnpm -r build` for both packages.
  - `pnpm test`: run lint + unit tests.

## 10. Security & Auth Considerations
- Store hashed password in `.env.local`; do not hardcode secrets.
- Use CSRF-safe pattern (JWT in Authorization header, not cookies) to avoid extra CSRF handling on local.
- Rate-limit login attempts even locally to prevent accidental lockouts during testing.

## 11. Deployment / Local Operation
- Target environment: developer laptop only.
- Provide `docker-compose.yml` for optional containerized run (Fastify + SQLite volume + Vite dev server).
- Document `pnpm install && pnpm dev` workflow plus seeded demo posts.

## 12. Open Questions / Next Steps
1. Choose SQLite file storage as default.
2. styling system (Tailwind).
3. Clarify need for future cloud export/deploy; design should allow API hardening if exposed publicly.
- **Immediate next steps**:
   1. Scaffold monorepo structure (`/apps/web`, `/apps/api`, `/packages/ui` optional).
   2. Initialize pnpm workspace, shared tsconfig, ESLint config.
   3. Implement Fastify skeleton with `GET /health`.
   4. Setup React + Vite app with baseline pages and API client.
