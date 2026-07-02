# MOSS Lean Revenue MVP — Current Status

**Last Updated:** 2026-07-02
**Branch:** `feature/repository-gateway-v1`

---

## Overall Project Status

| Phase | Description | Status |
|-------|-------------|--------|
| Phase 1 | Repository Gateway v1 | ✅ Complete — demo-ready |
| Phase 2 | Executive Diagnostic Engine v1 | ⏳ Not started |
| Phase 3 | Scoring Engine v1 | ⏳ Not started |
| Phase 4 | CRM Integration (Zoho) | ⏳ Not started |
| Phase 5 | Report Generator v1 | ⏳ Not started |
| Phase 6 | WordPress Integration | ⏳ Not started |
| Phase 7 | PostgreSQL Persistence Layer | ⏳ Not started |
| Phase 8 | Authentication / Authorisation | ⏳ Not started |
| Phase 9 | Production Deployment | ⏳ Not started |

---

## Completed: Repository Gateway v1

**Branch:** `feature/repository-gateway-v1`
**Tests:** 78 passing
**Build:** Clean

### What It Does

- Accepts document submissions via REST API
- Validates all 20 required metadata fields
- Stores approved documents in a structured local file repository
- Generates stable `documentId` (`documentCode__version`)
- Writes `document.md` and `metadata.json` per approved version
- Rejects duplicate approved versions (HTTP 409)
- Provides list, search, filter and retrieve endpoints
- Admin Web UI at `http://localhost:3001`

### How to Run

```powershell
# Terminal 1
npm run dev --workspace=apps/api
# API: http://localhost:3000/api

# Terminal 2
npm run dev --workspace=apps/admin-web
# UI:  http://localhost:3001
```

### Key Files

- `apps/api/src/modules/repository-gateway/` — NestJS backend module
- `apps/admin-web/src/` — Next.js Admin Web UI
- `docs/repository-gateway/demo-guide.md` — demo script
- `docs/repository-gateway/api-usage.md` — endpoint reference
- `docs/repository-gateway/manual-test-examples.md` — curl examples
- `docs/project-planning/repository-gateway-v1-checkpoint.md` — technical checkpoint

---

## Current Exclusions

| Item | Status |
|------|--------|
| PostgreSQL / TypeORM / Prisma | Not added — storage is local file system only |
| Authentication / JWT | Not added |
| WordPress integration | Not added |
| Zoho CRM | Not added |
| Direct AI platform extraction | Not added |
| Full MOSS engine | Not added |
| Audit event database persistence | Not added |

---

## Recommended Next Step

**Module: MOSS Executive Diagnostic Engine v1**

The Repository Gateway establishes the approved knowledge layer. The Executive Diagnostic Engine is the next component that will use this foundation to run structured assessments.

See `docs/project-planning/repository-gateway-v1-checkpoint.md` for detailed recommended scope.

---

## Infrastructure Status

| Component | Status |
|-----------|--------|
| Monorepo (Turborepo + npm workspaces) | ✅ Configured |
| NestJS API scaffold | ✅ Running |
| Next.js Admin Web scaffold | ✅ Running |
| PostgreSQL | ⏳ Not connected |
| Ubuntu VPS | ⏳ Not deployed |
| CI/CD Pipeline | ⏳ Not configured |
| SSL / Domain | ⏳ Not configured |

---

## Git Log (recent)

```
8d2bfd3 Fix horizontal overflow — constrain page, table, and modal to viewport width
9bdac50 Polish Admin Web UI layout — fix overflow, table truncation, View button, 1366px layout
c124390 Fix tags validation — empty array is valid, only reject non-array
6e54ba2 Fix API response unwrapping and 400 error parsing in Admin Web UI
19122a0 Add Repository Gateway Admin Web UI v1 — form, list, filter, detail viewer
af4b800 Add Repository Gateway v1 API usage docs and manual test examples
455be36 Add document search and retrieval — documentId, listDocuments, findById, filters
f17980b Fix storage root — resolve from monorepo root via REPOSITORY_STORAGE_ROOT env
9df0817 Add local file storage for approved Repository Gateway documents
5ec9c8e Add Repository Gateway validation rules, business logic and unit tests
dd6aadf Scaffold Repository Gateway backend skeleton
```
