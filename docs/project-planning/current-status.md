# MOSS Lean Revenue MVP — Current Status

**Last Updated:** 2026-07-02
**Branch:** `feature/repository-gateway-v2-routing-aware-submission`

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

## Completed: Repository Gateway v2 — RFP-001 Routing-Aware Submission

**Branch:** `feature/repository-gateway-v2-routing-aware-submission`
**Tests:** 442 passing
**Build:** Clean

### What It Does

- Accepts document submissions via REST API
- Validates all required metadata fields
- Resolves project from Project Registry (`projectId` optional, defaults to `physical-risk-moss`)
- Validates `sourcePlatform` and `fileType` against project's allowed lists (`fileType` optional, defaults to `md`)
- Routes approved documents to the correct RFP-001 directory section via routing rules or documentType fallback map
- Stores approved documents at: `[repositoryRoot]/[sectionKey]/[documentType]/[documentCode]/[version]/`
- Writes routing metadata (`projectId`, `fileType`, `sectionKey`, `sectionDisplayName`, `routingReason`) into `metadata.json`
- Generates stable `documentId` (`documentCode__version`)
- Writes `document.md` and `metadata.json` per approved version
- Rejects duplicate approved versions at same routed path (HTTP 409)
- Provides list, search, filter and retrieve endpoints (recursive scan — works with both old and new paths)
- Updates Master Document Index on every approved submission:
  - `[repositoryRoot]/master-document-index/master-document-index.json` (machine-readable)
  - `[repositoryRoot]/master-document-index/master-document-index.md` (human-readable)
- API response includes `indexUpdated: true` and `masterDocumentIndexPath`
- Updates Version Register on every approved submission:
  - `[repositoryRoot]/version-register/version-register.json` (machine-readable, grouped by documentCode, versions sorted semantically)
  - `[repositoryRoot]/version-register/version-register.md` (human-readable)
- API response includes `versionRegisterUpdated: true` and `versionRegisterPath`
- Processes optional document relationships from the `relationships` DTO field:
  - `[repositoryRoot]/document-relationships/document-relationships.json` (machine-readable, enriched from Master Document Index)
  - `[repositoryRoot]/document-relationships/document-relationships.md` (human-readable)
- API response includes `relationshipsUpdated`, `documentRelationshipsPath`, `relationshipCount`
- Records audit events for every pipeline step:
  - `[repositoryRoot]/audit-log/audit-log.json` (machine-readable, all events appended, sorted by timestamp)
  - `[repositoryRoot]/audit-log/audit-log.md` (human-readable)
  - Approved pipeline: `document_received` → `metadata_validated` → `route_resolved` → `document_stored` → `master_index_updated` → `version_register_updated` → `relationships_updated` → `submission_completed`
  - Draft/review: `document_received` → `metadata_validated` → `draft_or_review_skipped_storage` → `submission_completed`
  - Failures audited and original errors rethrown
- API response includes `auditLogged: true` and `auditLogPath`
- Validates Project Registry configuration on demand via `ProjectRegistryValidationService`:
  - 36 validation rule codes across 5 categories
  - Detects: missing fields, invalid providers, empty/duplicate sections, missing system sections, duplicate sources/file types, routing rule cross-reference errors
  - `GET /api/repository-gateway/governance/registry-validation` endpoint (no auth, backend/manual only)
  - App startup not blocked; live submission pipeline unchanged
- Governance state readable via REST API (no auth, backend/manual only):
  - `GET /governance/projects` — list all projects
  - `GET /governance/projects/:projectId` — get project config
  - `GET /governance/projects/:projectId/master-document-index`
  - `GET /governance/projects/:projectId/version-register`
  - `GET /governance/projects/:projectId/document-relationships` (filters: sourceDocumentCode, targetDocumentCode, relationshipType)
  - `GET /governance/projects/:projectId/audit-log` (filters: eventType, eventStatus, documentCode)
  - Unknown project returns HTTP 404 `PROJECT_NOT_FOUND`
- Supported relationship types: `references`, `depends_on`, `supersedes`, `related_to`, `implements`, `governs`, `supports`, `derives_from`, `records_decision_for`, `documents_change_for`
- Admin Web UI at `http://localhost:3001` (backward compatible — no new required fields, `relationships` is optional)
- Notion integration: **not connected** — local file storage only
- Database/auth/WordPress/Zoho: **not added**
- **RFP-001 local foundation is demo-ready** — see [demo-pack/README.md](../repository-gateway/demo-pack/README.md)

### RFP-001 Phases Completed

| Phase | Description | Status |
|-------|-------------|--------|
| Phase 1 | Project Registry Models + `ProjectRegistryService` | ✅ Complete |
| Phase 2 | Routing Engine + `RepositoryRoutingService` | ✅ Complete |
| Phase 3 | Routing-Aware Document Submission | ✅ Complete |
| Phase 4 | Master Document Index | ✅ Complete |
| Phase 5 | Version Register | ✅ Complete |
| Phase 6 | Document Relationships | ✅ Complete |
| Phase 7 | Audit Log | ✅ Complete |
| Phase 8 | Source, File-Type and Routing Rule Governance | ✅ Complete |
| Phase 9 | Repository Governance Read APIs | ✅ Complete |
| Phase 10 | End-to-End Demo Pack and Smoke Test Guide | ✅ Complete |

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
