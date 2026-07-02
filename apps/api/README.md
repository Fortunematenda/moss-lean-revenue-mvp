# API Application

Backend API service for the MOSS Lean Revenue MVP.

## Purpose

Provides RESTful API endpoints for:
- Repository Gateway operations
- Diagnostics and scoring
- Report generation
- CRM integration
- WordPress webhook handling
- Authentication and authorization

## Tech Stack

- **Framework:** NestJS 10
- **Language:** TypeScript 5
- **Runtime:** Node.js 20+
- **Database:** PostgreSQL (via TypeORM — Phase 1 setup)
- **Package manager:** npm workspaces
- **Monorepo:** Turborepo

## Development

```bash
# From repo root
npm install
npm run dev --workspace=apps/api

# Or via Turbo from root
npm run dev
```

## Key Files

- `nest-cli.json` — NestJS CLI configuration
- `tsconfig.json` — TypeScript compiler options
- `tsconfig.build.json` — Production build excludes
- `src/main.ts` — Application entry point
- `src/app.ts` — Root application module
