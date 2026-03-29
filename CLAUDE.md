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

## Specialized Agent Prompts

Elite-level agent definitions live in `docs/agents/`. When spinning up a specialized agent, feed it the relevant prompt file:

| Agent | File | Role |
|-------|------|------|
| Team Lead | `docs/agents/team-lead.md` | Decision-making, coordination, delivery, ADRs |
| Frontend | `docs/agents/frontend.md` | React 19, Next.js 15, a11y, Tailwind v4, performance |
| Backend | `docs/agents/backend.md` | API design, Prisma, PostgreSQL, security, caching |
| Architect | `docs/agents/architect.md` | System design, DDD, cloud patterns, trade-offs |
| QA | `docs/agents/qa.md` | Test strategy, edge cases, Vitest, Playwright, security testing |
| UX Designer | `docs/agents/ux-designer.md` | Design-first workflow, visual hierarchy, WCAG 2.2 |

## UX Agent & Design Workflow

Every feature with UI must follow this process:

1. **Design first** — UX agent creates design spec BEFORE implementation
2. **Product + UX collaborate** — Product and UX agents agree on design before Frontend starts
3. **Frontend implements** — based on the design spec
4. **UX verifies** — UX agent captures screenshots via Playwright and reviews against the design guide

### Design Guide

All agents must reference `docs/design-guide.md` for:
- Color palette, typography, component patterns
- SVG icon rules (MUST use explicit `width`/`height` — Tailwind v4 classes don't work on SVGs)
- UX verification checklist
- Known pitfalls

### Screenshot Verification

```bash
# Capture screenshots of all pages
BASE_URL=http://localhost:3000 npx tsx scripts/capture-screenshots.ts
```

Add new pages to `scripts/capture-screenshots.ts`. Screenshots saved to `screenshots/` (gitignored).

### Tailwind v4 Gotchas

- **SVG sizing**: NEVER use `h-5 w-5` on `<svg>` elements. Always use `width="20" height="20"` HTML attributes.
- **Non-standard classes**: `h-4.5`, `w-4.5` etc. don't exist. Use `w-[18px]` arbitrary values instead.
- **OneDrive**: Run `rm -rf .next` before restarting dev server to avoid symlink errors.
