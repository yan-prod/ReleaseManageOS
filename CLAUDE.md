# CLAUDE.md — Project Instructions for AI Agents

## Project Overview

ReleaseManageOS is a full-lifecycle release management platform. AI agents are first-class users (executors via API), humans are approval operators.

## Tech Stack

- Next.js 15 (App Router) — TypeScript full-stack
- PostgreSQL 16 — relational data, audit logs
- Redis 7 — caching, sessions, real-time events
- Prisma — ORM, migrations
- shadcn/ui + Tailwind CSS — UI components
- Vitest — unit/integration tests
- Playwright — E2E tests
- Docker Compose — local development and deployment

## Project Structure

Feature-based modules under `src/modules/`. Each module has its own `components/`, `services/`, `hooks/`, `types.ts`, and `__tests__/`.

- `src/app/` — Next.js routing and API routes only
- `src/modules/` — domain logic (releases, approvals, agents, etc.)
- `src/components/` — shared UI components
- `src/lib/` — shared utilities (db, auth, redis)
- `prisma/` — database schema and migrations
- `e2e/` — Playwright E2E tests
- `docker/` — Docker configurations

## Development Commands

```bash
npm run dev          # Start dev server
npm test             # Run unit/integration tests (Vitest)
npm run test:e2e     # Run E2E tests (Playwright)
npm run test:coverage # Coverage report (target: 80%+)
npm run lint         # ESLint
npm run typecheck    # TypeScript type checking
npm run build        # Production build
```

## Git Workflow

- Feature branches: `feature/p<phase>-<number>-<short-name>`
- Conventional commits: `feat(scope): description`, `fix(scope): description`
- PRs: `[Phase X] Feature X.Y: <description>`
- Tests must pass before merge
- Coverage must stay above 80%

## Key Architecture Decisions

1. **AI agents are first-class users** — Agent role in RBAC, API gateway in Phase 1
2. **Agents cannot approve** — Only humans can approve gates
3. **Immutable audit log** — Every action (human or agent) is logged
4. **Feature-based modules** — Code organized by domain, not by technical layer
5. **Versioned API** — `/api/v1/` for agents, `/api/internal/` for web UI

## Database

- Prisma schema at `prisma/schema.prisma`
- Run migrations: `npx prisma migrate dev`
- Seed data: `npx prisma db seed`
- Studio: `npx prisma studio`
