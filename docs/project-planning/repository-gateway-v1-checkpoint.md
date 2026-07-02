# Repository Gateway v1 — Project Checkpoint

**Date:** 2026-07-02
**Branch:** `feature/repository-gateway-v1`
**Status:** ✅ Demo-ready

---

## What Was Built

Repository Gateway v1 is the first proprietary MOSS component. It provides approved-only document capture, validation, versioning, local file storage, search, retrieval, and an Admin Web UI.

---

## Features Delivered

| Feature | Status |
|---------|--------|
| Validation — all 20 required metadata fields | ✅ Complete |
| Allowed `status` values (draft, review, approved, archived) | ✅ Complete |
| Allowed `sourcePlatform` values | ✅ Complete |
| Version format enforcement (`vMAJOR.MINOR`) | ✅ Complete |
| Draft/review version must be `v0.x` | ✅ Complete |
| Approved version must be `v1.0` or higher | ✅ Complete |
| `approvedBy`, `dateApproved`, `documentContent` required for approved | ✅ Complete |
| Approved-only official storage (draft/review not stored) | ✅ Complete |
| `document.md` created on approval | ✅ Complete |
| `metadata.json` created on approval | ✅ Complete |
| `documentId` generated as `documentCode__version` | ✅ Complete |
| Duplicate version conflict detection (HTTP 409) | ✅ Complete |
| List all stored approved documents | ✅ Complete |
| Filter documents by 10 fields | ✅ Complete |
| Retrieve document by `documentId` | ✅ Complete |
| Retrieve document with `includeContent=true` | ✅ Complete |
| Storage root configurable via `REPOSITORY_STORAGE_ROOT` env var | ✅ Complete |
| Admin Web UI — document creation form | ✅ Complete |
| Admin Web UI — document list with filters | ✅ Complete |
| Admin Web UI — document detail modal with content | ✅ Complete |
| Admin Web UI — API health status indicator | ✅ Complete |
| CORS enabled for Admin Web | ✅ Complete |

---

## Technical Stack

| Layer | Technology |
|-------|------------|
| API Framework | NestJS + TypeScript |
| Admin UI | Next.js 15 + TypeScript |
| Monorepo | Turborepo + npm workspaces |
| Storage | Local file system (`fs`) |
| Styling | CSS Modules |
| Testing | Jest |

---

## Test Results

```
Test Suites: 3 passed, 3 total
Tests:       78 passed, 78 total

Suites:
  - repository-document.validator.spec.ts  (30 tests)
  - repository-storage.service.spec.ts     (22 tests)
  - repository-gateway.service.spec.ts     (26 tests)
```

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | Global API health |
| `GET` | `/api/repository-gateway/health` | Module health |
| `POST` | `/api/repository-gateway/documents` | Submit document |
| `GET` | `/api/repository-gateway/documents` | List with filters |
| `GET` | `/api/repository-gateway/documents/:id` | Get by documentId |
| `GET` | `/api/repository-gateway/documents/:id?includeContent=true` | Get with content |

---

## Storage Path Structure

```
storage/repository/physical-risk/moss/modules/
  [moduleCode]/
    [subModuleCode]/
      [chapterCode]/
        [documentType]/
          [version]/
            document.md
            metadata.json
```

---

## documentId Format

```
[documentCode]__[version]
```

Example: `MOSS-CAT-901-SPEC-001__v1.0`

---

## Files Delivered

### API (`apps/api/src/modules/repository-gateway/`)

| File | Description |
|------|-------------|
| `repository-gateway.module.ts` | NestJS module |
| `repository-gateway.controller.ts` | HTTP endpoints |
| `repository-gateway.service.ts` | Business logic |
| `repository-gateway.service.spec.ts` | Unit tests |
| `dto/create-repository-document.dto.ts` | Create DTO |
| `dto/document-filter.dto.ts` | Filter query DTO |
| `models/repository-document.model.ts` | TypeScript types + `generateDocumentId()` |
| `validators/repository-document.validator.ts` | All validation logic |
| `validators/repository-document.validator.spec.ts` | Validator tests |
| `services/repository-storage.service.ts` | File I/O service |
| `services/repository-storage.service.spec.ts` | Storage service tests |

### Admin Web (`apps/admin-web/src/`)

| File | Description |
|------|-------------|
| `app/layout.tsx` | Root layout |
| `app/page.tsx` | Main page component |
| `app/page.module.css` | Page layout styles |
| `styles/globals.css` | Global CSS reset |
| `lib/api.ts` | Typed API client |
| `features/repository-gateway/types.ts` | TypeScript types |
| `features/repository-gateway/HealthStatus.tsx` | API health indicator |
| `features/repository-gateway/DocumentForm.tsx` | Document creation form |
| `features/repository-gateway/DocumentList.tsx` | Document table + filters |
| `features/repository-gateway/DocumentDetail.tsx` | Detail modal with content |

### Documentation (`docs/repository-gateway/`)

| File | Description |
|------|-------------|
| `README.md` | Module overview + implementation status table |
| `api-usage.md` | Full endpoint reference |
| `manual-test-examples.md` | curl and Postman test examples |
| `demo-guide.md` | Step-by-step demo script |

---

## Not Yet Implemented (Deferred)

| Feature | Notes |
|---------|-------|
| PostgreSQL persistence | Deferred to Phase 2 |
| Authentication / authorisation | Deferred |
| Frontend UI beyond admin | Deferred |
| Direct AI platform extraction | Deferred |
| WordPress integration | Deferred |
| Zoho CRM integration | Deferred |
| Audit event persistence | Deferred |
| Document update via `PUT` | Placeholder only |

---

## Decisions Made

| Decision | Rationale |
|----------|-----------|
| File-based storage only | Avoids database dependency in v1; sufficient for demo and early operations |
| `documentCode__version` as documentId | Stable, deterministic, human-readable, no UUID dependency |
| Approved-only repository rule | Enforces quality gate; keeps repository clean for downstream engines |
| `REPOSITORY_STORAGE_ROOT` env var | Allows CI and test environments to isolate storage root |

---

## Recommended Next Module

**MOSS Executive Diagnostic Engine v1**

The Repository Gateway stores the methodology and specification documents. The Executive Diagnostic Engine is the next logical component — it will consume approved documents from the repository to run structured assessments against client organisations.

Suggested scope for v1:
- Questionnaire data structure
- Assessment session management
- Scoring engine (rules-based)
- Results classification
- Link to Repository Gateway documents as reference assets

See `docs/architecture/` for broader platform context.
