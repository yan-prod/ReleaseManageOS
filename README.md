# ReleaseManageOS

Full-lifecycle release management platform where AI agents execute and humans approve.

## Overview

ReleaseManageOS centralizes software release management for R&D teams. AI agents (Claude, Codex, custom) operate the platform via API — creating releases, syncing data, generating notes, assessing risk — while humans serve as approval operators at decision gates.

## Tech Stack

- **Frontend/Backend**: Next.js 15 (App Router, TypeScript)
- **Database**: PostgreSQL 16
- **Cache**: Redis 7
- **ORM**: Prisma
- **UI**: shadcn/ui + Tailwind CSS
- **Auth**: NextAuth.js v5 (OAuth2/SAML + API keys)
- **Testing**: Vitest + Playwright
- **Deployment**: Docker Compose (self-hosted)

## Getting Started

### Prerequisites

- Node.js 20+
- Docker & Docker Compose
- GitHub account (for OAuth)

### Development

```bash
# Clone the repo
git clone https://github.com/yan-prod/ReleaseManageOS.git
cd ReleaseManageOS

# Copy environment variables
cp .env.example .env

# Start infrastructure (PostgreSQL, Redis)
docker compose -f docker/docker-compose.dev.yml up -d

# Install dependencies
npm install

# Run database migrations
npx prisma migrate dev

# Seed development data
npx prisma db seed

# Start development server
npm run dev
```

The app will be available at `http://localhost:3000`.

### Testing

```bash
# Unit & integration tests
npm test

# E2E tests
npm run test:e2e

# Coverage report
npm run test:coverage
```

## Documentation

- [Product Requirements Document](docs/PRD.md)

## License

Proprietary — All rights reserved.
