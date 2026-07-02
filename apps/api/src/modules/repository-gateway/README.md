# Repository Gateway Module

MOSS Repository Gateway v1 — approved-only document storage, search, and retrieval.

## Purpose

Allows approved project documents to be submitted, validated, versioned, and written to a structured local repository. Draft and review documents are validated but never written to the official storage path.

## Module Files

| File | Purpose |
|------|---------|
| `repository-gateway.module.ts` | NestJS module — registers controller, service, and storage service |
| `repository-gateway.controller.ts` | HTTP endpoints: health, create, list, findById, update |
| `repository-gateway.service.ts` | Business logic — validation, storage dispatch, list/retrieve |
| `repository-gateway.service.spec.ts` | Unit tests for service logic |
| `dto/create-repository-document.dto.ts` | DTO for creating a document (20 required fields + documentContent) |
| `dto/update-repository-document.dto.ts` | DTO for updating a document (placeholder) |
| `dto/document-filter.dto.ts` | Query filter DTO for list endpoint (10 filter fields) |
| `models/repository-document.model.ts` | Types: `DocumentStatus`, `SourcePlatform`, `DocumentMetadata`, `RepositoryDocument`, `generateDocumentId()` |
| `validators/repository-document.validator.ts` | 6 named validation helpers + `generateStoragePath()` |
| `validators/repository-document.validator.spec.ts` | Unit tests — 29 tests covering all validation rules |
| `services/repository-storage.service.ts` | File I/O: write approved docs, list, findById, filter, read content |
| `services/repository-storage.service.spec.ts` | Unit tests — 22 tests with mocked `fs` |

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/repository-gateway/health` | Module health check |
| `POST` | `/api/repository-gateway/documents` | Submit a document (approved writes to disk; draft/review does not) |
| `GET` | `/api/repository-gateway/documents` | List all stored approved documents, with optional filters |
| `GET` | `/api/repository-gateway/documents/:id` | Retrieve document metadata by `documentId` |
| `GET` | `/api/repository-gateway/documents/:id?includeContent=true` | Retrieve document metadata + markdown content |
| `PUT` | `/api/repository-gateway/documents/:id` | Update a document (placeholder — not yet implemented) |

## documentId Format

```
[documentCode]__[version]
```

Example: `MOSS-CAT-901-SPEC-001__v1.0`

## Storage Path Format

```
storage/repository/physical-risk/moss/modules/[moduleCode]/[subModuleCode]/[chapterCode]/[documentType]/[version]/
```

Each approved version folder contains:
- `document.md` — formatted markdown with all metadata + content
- `metadata.json` — all metadata fields including `documentId`, `storagePath`, `createdAt`

## Business Rules

- All 20 metadata fields are required
- `status` must be one of: `draft`, `review`, `approved`, `archived`
- `sourcePlatform` must be one of: `chatgpt`, `claude`, `gemini`, `manual`, `other`
- `version` must match `vMAJOR.MINOR` (e.g. `v0.1`, `v1.0`)
- Draft/review documents must use `v0.x`
- Approved documents must use `v1.0` or higher
- Approved documents require `approvedBy`, `dateApproved`, and `documentContent`
- Duplicate approved version returns HTTP 409
- Draft/review documents are not written to the official storage path

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `REPOSITORY_STORAGE_ROOT` | `storage/repository` (relative to monorepo root) | Physical root for approved document storage |

## Not Yet Implemented

| Feature | Notes |
|---------|-------|
| PostgreSQL persistence | Deferred to Phase 2 |
| Authentication / authorisation | Deferred |
| Frontend UI | Deferred |
| WordPress integration | Deferred |
| Zoho CRM integration | Deferred |
| Audit event persistence | Deferred |
| Document update via PUT | Placeholder only |

## Further Documentation

See `docs/repository-gateway/` for:
- [api-usage.md](../../../../../docs/repository-gateway/api-usage.md) — full endpoint reference
- [manual-test-examples.md](../../../../../docs/repository-gateway/manual-test-examples.md) — curl and Postman examples
