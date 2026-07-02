# Repository Gateway v2 — API Usage (RFP-001 Routing-Aware)

## Base URL

```
http://localhost:3000/api
```

---

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Root API health check |
| `GET` | `/repository-gateway/health` | Repository Gateway module health check |
| `POST` | `/repository-gateway/documents` | Submit a document (approved or draft) |
| `GET` | `/repository-gateway/documents` | List all stored approved documents |
| `GET` | `/repository-gateway/documents/:id` | Retrieve a document by `documentId` |
| `GET` | `/repository-gateway/documents/:id?includeContent=true` | Retrieve a document with its markdown content |

---

## Document ID Format

Every approved document is assigned a stable `documentId` at write time:

```
[documentCode]__[version]
```

**Example:**
```
MOSS-CAT-901-SPEC-001__v1.0
```

The `documentId` is included in:
- The `POST /documents` response
- Every `metadata.json` file on disk
- The URL parameter for `GET /documents/:id`

---

## POST /repository-gateway/documents

### Approved Document Payload

```json
{
  "documentTitle": "Revenue Generation MVP Specification",
  "documentCode": "MOSS-CAT-901-SPEC-001",
  "projectName": "MOSS Lean Revenue MVP",
  "clientName": "MOSS Internal",
  "moduleCode": "MOSS-CAT",
  "moduleName": "MOSS Categorisation Module",
  "subModuleCode": "901",
  "subModuleName": "Revenue Generation",
  "chapterCode": "revenue-generation-mvp",
  "chapterName": "Revenue Generation MVP",
  "documentType": "specification",
  "version": "v1.0",
  "status": "approved",
  "sourcePlatform": "chatgpt",
  "createdBy": "John Smith",
  "approvedBy": "Jane Doe",
  "dateCreated": "2026-07-02",
  "dateApproved": "2026-07-02",
  "tags": ["revenue", "specification", "mvp"],
  "summary": "Defines the MVP scope for the Revenue Generation sub-module.",
  "documentContent": "## Introduction\n\nThis document defines the MVP scope.",
  "projectId": "physical-risk-moss",
  "fileType": "md"
}
```

> **Note:** `projectId` defaults to `physical-risk-moss` if omitted. `fileType` defaults to `md` if omitted. Existing Admin Web UI submissions without these fields continue to work.

**Expected response (HTTP 201):**

```json
{
  "success": true,
  "message": "Document approved and written to local repository at: storage/repository/physical-risk/moss/technical-specifications/specification/MOSS-CAT-901-SPEC-001/v1.0/",
  "data": {
    "message": "Document approved and written to local repository at: ...",
    "document": {
      "documentId": "MOSS-CAT-901-SPEC-001__v1.0",
      "documentTitle": "Revenue Generation MVP Specification",
      "status": "approved",
      "projectId": "physical-risk-moss",
      "fileType": "md",
      "sectionKey": "technical-specifications",
      "sectionDisplayName": "Technical Specifications",
      "repositoryProvider": "local",
      "routingReason": "Resolved via documentType fallback map: 'specification' → 'technical-specifications'",
      "storagePath": "storage/repository/physical-risk/moss/technical-specifications/specification/MOSS-CAT-901-SPEC-001/v1.0/",
      "createdAt": "2026-07-02T..."
    },
    "storedFiles": {
      "documentPath": "storage/repository/.../v1.0/document.md",
      "metadataPath": "storage/repository/.../v1.0/metadata.json"
    },
    "indexUpdated": true,
    "masterDocumentIndexPath": "storage/repository/physical-risk/moss/master-document-index/master-document-index.json",
    "versionRegisterUpdated": true,
    "versionRegisterPath": "storage/repository/physical-risk/moss/version-register/version-register.json",
    "relationshipsUpdated": true,
    "documentRelationshipsPath": "storage/repository/physical-risk/moss/document-relationships/document-relationships.json",
    "relationshipCount": 1,
    "auditLogged": true,
    "auditLogPath": "storage/repository/physical-risk/moss/audit-log/audit-log.json"
  },
  "timestamp": "2026-07-02T..."
}
```

### Master Document Index

Every approved document automatically updates the project's Master Document Index:

| File | Path |
|------|------|
| JSON index | `[repositoryRoot]/master-document-index/master-document-index.json` |
| Markdown index | `[repositoryRoot]/master-document-index/master-document-index.md` |

**Example paths (MOSS project):**
```
storage/repository/physical-risk/moss/master-document-index/master-document-index.json
storage/repository/physical-risk/moss/master-document-index/master-document-index.md
```

- The JSON is machine-readable and contains all indexed entries.
- The Markdown renders as a human-readable table for demo and review.
- Draft and review documents are **not** indexed.
- If the same `documentId` is re-submitted, the entry is **updated** (not duplicated).
- Entries are sorted by `documentCode` then `version`.

---

### Governance Read APIs

All governance read endpoints are under `/api/repository-gateway/governance/`. No authentication required. Backend/manual verification only.

| Endpoint | Description |
|----------|-------------|
| `GET /governance/registry-validation` | Validate entire Project Registry configuration |
| `GET /governance/projects` | List all projects in registry |
| `GET /governance/projects/:projectId` | Get single project config |
| `GET /governance/projects/:projectId/master-document-index` | Read Master Document Index for a project |
| `GET /governance/projects/:projectId/version-register` | Read Version Register for a project |
| `GET /governance/projects/:projectId/document-relationships` | Read Document Relationships (optional filters) |
| `GET /governance/projects/:projectId/audit-log` | Read Audit Log (optional filters) |

**Project not found response (HTTP 404):**
```json
{
  "statusCode": 404,
  "message": "Project not found: unknown-project",
  "error": "Not Found"
}
```

**Document Relationships — optional query parameters:**
- `?sourceDocumentCode=MOSS-CAT-901-SPEC-001`
- `?targetDocumentCode=MOSS-CAT-901-DEC-001`
- `?relationshipType=references`

**Audit Log — optional query parameters:**
- `?eventType=document_stored`
- `?eventStatus=success` (or `failed`, `skipped`)
- `?documentCode=MOSS-CAT-901-SPEC-001`

---

### Governance — Registry Validation

**Endpoint:** `GET /api/repository-gateway/governance/registry-validation`

Validates the entire Project Registry configuration: project fields, directory sections, allowed sources, allowed file types, and routing rules. Returns a structured report of errors and warnings.

**Example response (passing):**
```json
{
  "success": true,
  "message": "Registry validation passed",
  "data": {
    "valid": true,
    "errors": [],
    "warnings": [],
    "projectCount": 1,
    "validatedAt": "2026-07-02T20:00:00.000Z"
  },
  "timestamp": "2026-07-02T20:00:00.000Z"
}
```

**Example response (with issues):**
```json
{
  "success": true,
  "message": "Registry validation found issues",
  "data": {
    "valid": false,
    "errors": [
      {
        "severity": "error",
        "code": "EMPTY_ALLOWED_SOURCES",
        "message": "Project \"physical-risk-moss\" has no allowedSources defined.",
        "projectId": "physical-risk-moss",
        "field": "allowedSources",
        "sectionKey": null,
        "ruleId": null
      }
    ],
    "warnings": [],
    "projectCount": 1,
    "validatedAt": "2026-07-02T20:00:00.000Z"
  }
}
```

**Validation rule codes:**

| Code | Severity | Description |
|------|----------|-------------|
| `MISSING_PROJECT_ID` | error | projectId is missing |
| `MISSING_PROJECT_NAME` | error | projectName is missing |
| `MISSING_CLIENT_NAME` | error | clientName is missing |
| `INVALID_REPOSITORY_PROVIDER` | error | repositoryProvider is not `local` or `notion` |
| `MISSING_REPOSITORY_ROOT` | error | repositoryRoot is missing |
| `MISSING_DEFAULT_TEMPLATE_ID` | error | defaultDirectoryTemplateId is missing |
| `EMPTY_SECTIONS` | error | No sections defined |
| `MISSING_SECTION_KEY` | error | Section has no sectionKey |
| `MISSING_SECTION_DISPLAY_NAME` | error | Section missing displayName |
| `INVALID_SECTION_ORDER` | error | Section order not a positive integer |
| `DUPLICATE_SECTION_KEY` | error | Duplicate sectionKey |
| `DUPLICATE_SECTION_ORDER` | error | Duplicate section order |
| `INVALID_ACCEPTED_DOCUMENT_TYPES` | error | acceptedDocumentTypes not an array |
| `MISSING_REQUIRED_SYSTEM_SECTION` | error | `master-document-index` or `version-register` missing |
| `DISABLED_SECTION` | warning | Section is disabled |
| `EMPTY_ALLOWED_SOURCES` | error | No allowedSources defined |
| `DUPLICATE_ALLOWED_SOURCE` | error | Duplicate source entry |
| `BLANK_ALLOWED_SOURCE` | error | Blank source entry |
| `NO_RECOMMENDED_SOURCE` | warning | None of the recommended sources present |
| `EMPTY_ALLOWED_FILE_TYPES` | error | No allowedFileTypes defined |
| `DUPLICATE_ALLOWED_FILE_TYPE` | error | Duplicate file type entry |
| `BLANK_ALLOWED_FILE_TYPE` | error | Blank file type entry |
| `FILE_TYPE_HAS_LEADING_DOT` | error | File type includes leading dot |
| `MD_NOT_ALLOWED` | warning | `md` not in allowedFileTypes |
| `MISSING_RULE_ID` | error | Routing rule has no ruleId |
| `MISSING_RULE_NAME` | error | Routing rule missing ruleName |
| `INVALID_RULE_PRIORITY` | error | Rule priority not a positive integer |
| `MISSING_DESTINATION_SECTION_KEY` | error | Rule missing destinationSectionKey |
| `UNKNOWN_DESTINATION_SECTION` | error | destinationSectionKey not found |
| `DESTINATION_SECTION_DISABLED` | error | Destination section is disabled |
| `DUPLICATE_RULE_ID` | error | Duplicate ruleId |
| `DUPLICATE_RULE_PRIORITY` | warning | Duplicate rule priority |
| `EMPTY_RULE_MATCH` | error | Rule match has no criteria |
| `RULE_SOURCE_NOT_ALLOWED` | error | match.sourcePlatform not in allowedSources |
| `RULE_FILE_TYPE_NOT_ALLOWED` | error | match.fileType not in allowedFileTypes |

- No authentication required.
- This endpoint is for backend/manual verification only.
- App startup is not blocked by validation results.

---

### Audit Log

Every submission records audit events regardless of status. Approved submissions record the full pipeline. Draft/review submissions record skipped-storage events. Failures and conflicts are also audited and the original error is still thrown.

| File | Path |
|------|------|
| JSON | `[repositoryRoot]/audit-log/audit-log.json` |
| Markdown | `[repositoryRoot]/audit-log/audit-log.md` |

**Pipeline event types (in order for approved submissions):**
`document_received` → `metadata_validated` → `route_resolved` → `document_stored` → `master_index_updated` → `version_register_updated` → `relationships_updated` → `submission_completed`

**Failure event types:**
`validation_failed`, `routing_failed`, `duplicate_conflict`, `storage_failed`, `master_index_failed`, `version_register_failed`, `relationships_failed`

**Draft/review event types:**
`document_received` → `metadata_validated` → `draft_or_review_skipped_storage` → `submission_completed`

- Events are appended; existing events are never overwritten.
- Events are sorted by timestamp ascending.
- `auditLogged: true` and `auditLogPath` are always included in the response when audit succeeds.

---

### Document Relationships

Approved documents may optionally supply a `relationships` array in the request payload:

```json
"relationships": [
  {
    "targetDocumentCode": "MOSS-CAT-901-DEC-001",
    "targetVersion": "v1.0",
    "relationshipType": "references",
    "relationshipLabel": "References architecture decision",
    "relationshipReason": "This spec is derived from the ADR"
  }
]
```

**Available `relationshipType` values:**
`references`, `depends_on`, `supersedes`, `related_to`, `implements`, `governs`, `supports`, `derives_from`, `records_decision_for`, `documents_change_for`

**Relationship files:**

| File | Path |
|------|------|
| JSON | `[repositoryRoot]/document-relationships/document-relationships.json` |
| Markdown | `[repositoryRoot]/document-relationships/document-relationships.md` |

- `relationships` is **optional** — omitting it does not cause any error.
- If the target document exists in the Master Document Index, target metadata is enriched automatically.
- Duplicates (same `sourceDocumentId` + `targetDocumentCode` + `targetVersion` + `relationshipType`) are updated, not duplicated.
- Draft/review documents do not create relationship records.

---

### Version Register

Every approved document also updates the project's Version Register, which tracks all versions of every document:

| File | Path |
|------|------|
| JSON register | `[repositoryRoot]/version-register/version-register.json` |
| Markdown register | `[repositoryRoot]/version-register/version-register.md` |

**Example paths (MOSS project):**
```
storage/repository/physical-risk/moss/version-register/version-register.json
storage/repository/physical-risk/moss/version-register/version-register.md
```

- Documents are grouped by `documentCode`.
- Versions are sorted semantically (`v1.0`, `v1.1`, `v2.0`).
- `latestVersion`, `latestDocumentId`, `latestStatus`, `latestStoragePath` are always up to date.
- If the same `documentId` is re-submitted, the entry is **updated** (not duplicated).
- Draft and review documents are **not** registered.
- Version Register update only happens after successful storage **and** Master Document Index update.

---

### RFP-001 Storage Path Format

New approved documents are stored using the RFP-001 routing-aware path:

```
[repositoryRoot]/[sectionKey]/[documentType]/[documentCode]/[version]/
```

**Example:**
```
storage/repository/physical-risk/moss/technical-specifications/specification/MOSS-CAT-901-SPEC-001/v1.0/
```

Legacy documents stored under the old `modules/[moduleCode]/[subModuleCode]/...` path remain readable — listing and retrieval scan all `metadata.json` files recursively regardless of path shape.

---

### Draft Document Payload

Draft documents are validated and accepted by the API but are **not written to the official repository folder**. No files are created on disk.

```json
{
  "documentTitle": "Revenue Generation MVP — Draft Notes",
  "documentCode": "MOSS-CAT-901-SPEC-001",
  "projectName": "MOSS Lean Revenue MVP",
  "clientName": "MOSS Internal",
  "moduleCode": "MOSS-CAT",
  "moduleName": "MOSS Categorisation Module",
  "subModuleCode": "901",
  "subModuleName": "Revenue Generation",
  "chapterCode": "revenue-generation-mvp",
  "chapterName": "Revenue Generation MVP",
  "documentType": "specification",
  "version": "v0.1",
  "status": "draft",
  "sourcePlatform": "manual",
  "createdBy": "John Smith",
  "dateCreated": "2026-07-02",
  "tags": ["draft", "revenue"],
  "summary": "Initial draft notes for revenue generation scope."
}
```

> **Note:** `approvedBy`, `dateApproved`, and `documentContent` are not required for drafts.
> Draft version must start with `v0.x`. Using `v1.0+` on a draft returns HTTP 400.

**Expected response (HTTP 201):**

```json
{
  "success": true,
  "data": {
    "message": "Document submitted with status \"draft\" — document remains outside the official repository until approved.",
    "document": {
      "id": "draft-placeholder",
      "status": "draft",
      "storagePath": null
    }
  }
}
```

---

## GET /repository-gateway/documents

Lists all stored approved documents by scanning `metadata.json` files in the repository storage root.

**No filters:**
```
GET http://localhost:3000/api/repository-gateway/documents
```

**Filter by `documentCode` (exact):**
```
GET http://localhost:3000/api/repository-gateway/documents?documentCode=MOSS-CAT-901-SPEC-001
```

**Filter by `moduleCode` (exact):**
```
GET http://localhost:3000/api/repository-gateway/documents?moduleCode=MOSS-CAT
```

**Filter by `documentType` (exact):**
```
GET http://localhost:3000/api/repository-gateway/documents?documentType=specification
```

**Filter by `sourcePlatform` (exact):**
```
GET http://localhost:3000/api/repository-gateway/documents?sourcePlatform=chatgpt
```

**Filter by `version` (exact):**
```
GET http://localhost:3000/api/repository-gateway/documents?version=v1.0
```

**Filter by `tag` (exact, single tag):**
```
GET http://localhost:3000/api/repository-gateway/documents?tag=revenue
```

**Filter by `documentTitle` (case-insensitive partial match):**
```
GET http://localhost:3000/api/repository-gateway/documents?documentTitle=revenue
```

**Multiple filters combined:**
```
GET http://localhost:3000/api/repository-gateway/documents?moduleCode=MOSS-CAT&documentType=specification&version=v1.0
```

**Expected response:**
```json
{
  "success": true,
  "data": {
    "message": "Found 1 document(s) in the repository",
    "total": 1,
    "documents": [
      {
        "documentId": "MOSS-CAT-901-SPEC-001__v1.0",
        "documentTitle": "Revenue Generation MVP Specification",
        "documentCode": "MOSS-CAT-901-SPEC-001",
        "version": "v1.0",
        "status": "approved",
        "storagePath": "storage/repository/.../v1.0/",
        "createdAt": "2026-07-02T..."
      }
    ]
  }
}
```

---

## GET /repository-gateway/documents/:id

Retrieve a single document by its `documentId`. Returns metadata only by default.

```
GET http://localhost:3000/api/repository-gateway/documents/MOSS-CAT-901-SPEC-001__v1.0
```

**With document content:**
```
GET http://localhost:3000/api/repository-gateway/documents/MOSS-CAT-901-SPEC-001__v1.0?includeContent=true
```

When `includeContent=true`, the `documentContent` field is populated with the raw markdown from `document.md`.

---

## Storage Output

For every approved document, two files are written:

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

**Example:**
```
storage/repository/physical-risk/moss/modules/MOSS-CAT/901/revenue-generation-mvp/specification/v1.0/document.md
storage/repository/physical-risk/moss/modules/MOSS-CAT/901/revenue-generation-mvp/specification/v1.0/metadata.json
```

`metadata.json` contains all document fields including `documentId`, `storagePath`, and `createdAt`.

`document.md` contains a formatted markdown document with all metadata headers and the full `documentContent`.

---

## Error Reference

### HTTP 400 — Validation Failed

**Missing required field:**
```json
{
  "message": "Validation failed — document not created",
  "errors": ["documentTitle is required"]
}
```

**Invalid `status`:**
```json
{
  "errors": ["status must be one of: draft, review, approved, archived"]
}
```

**Invalid `sourcePlatform`:**
```json
{
  "errors": ["sourcePlatform must be one of: chatgpt, claude, gemini, manual, other"]
}
```

**Invalid `version` format:**
```json
{
  "errors": ["version format is invalid: \"1.0\". Must match vMAJOR.MINOR (e.g. v0.1, v1.0, v2.0)"]
}
```

**Approved document missing `documentContent`:**
```json
{
  "errors": ["documentContent is required when status is approved"]
}
```

**Approved document using `v0.x` version:**
```json
{
  "errors": ["approved documents must use v1.0 or higher — v0.x versions are for drafts only"]
}
```

**Draft/review document using `v1.x+` version:**
```json
{
  "errors": ["draft/review documents must use v0.x version — v1.0+ is reserved for approved documents"]
}
```

---

### HTTP 409 — Version Conflict

Returned when an approved document with the same `documentCode` and `version` already exists on disk.

```json
{
  "message": "Version conflict — folder already exists for this approved version",
  "storagePath": "storage/repository/.../v1.0/",
  "hint": "Increment the version (e.g. v1.1) to create a new approved entry"
}
```

---

### HTTP 404 — Document Not Found

Returned when `GET /documents/:id` is called with an unknown `documentId`.

```json
{
  "message": "Document not found: MOSS-CAT-901-SPEC-001__v2.0"
}
```

---

## Current Exclusions (v1)

The following are intentionally not implemented in v1:

| Feature | Status |
|---------|--------|
| PostgreSQL / database persistence | Deferred |
| Authentication / authorisation | Deferred |
| Frontend UI (Admin Web) | Deferred |
| WordPress integration | Deferred |
| Zoho CRM integration | Deferred |
| Direct AI platform extraction (ChatGPT, Claude, Gemini) | Deferred |
| Audit event persistence | Deferred |
| Document update / versioning via PUT | Placeholder only |
