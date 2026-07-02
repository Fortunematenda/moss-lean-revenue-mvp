# Admin Web Application

Admin web interface for the MOSS Lean Revenue MVP.

## Purpose

Provides a web-based admin interface for:
- Repository Gateway management
- Diagnostics and scoring
- Report generation and viewing
- CRM integration monitoring
- WordPress webhook monitoring
- User and role management

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript 5
- **Runtime:** Node.js 20+
- **Package manager:** npm workspaces
- **Monorepo:** Turborepo
- **Dev port:** 3001

## Development

```bash
# From repo root
npm install
npm run dev --workspace=apps/admin-web

# Or via Turbo from root
npm run dev
```

## Key Files

- `next.config.ts` — Next.js configuration
- `tsconfig.json` — TypeScript compiler options
- `src/app/` — App Router pages and layouts
