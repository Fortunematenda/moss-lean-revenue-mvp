# Repository Gateway v2 — Manual Test Examples (RFP-001 Routing-Aware)

> **For a full PowerShell smoke test guide with sample payloads, see:**
> [`demo-pack/smoke-test-guide.md`](./demo-pack/smoke-test-guide.md)
>
> Sample JSON payloads are in `demo-pack/sample-payloads/`.

## Prerequisites

1. Start the API dev server:
```powershell
npm run dev --workspace=apps/api
```
The API starts at: `http://localhost:3000/api`

2. Confirm it is running:
```
GET http://localhost:3000/api/health
```
Expected: `{ "success": true, "data": { "status": "ok" } }`

---

## 1. Health Checks

### Root health
```bash
curl http://localhost:3000/api/health
```

### Repository Gateway module health
```bash
curl http://localhost:3000/api/repository-gateway/health
```

**Expected:**
```json
{ "success": true, "data": { "status": "ok", "module": "RepositoryGateway" } }
```

---

## 2. Submit an Approved Document (RFP-001 Routing-Aware)

> `projectId` and `fileType` are optional. If omitted, they default to `physical-risk-moss` and `md` respectively.
> The document will be routed to the correct RFP-001 section based on `documentType`.
> Example: `documentType: specification` routes to `technical-specifications`.

```bash
curl -X POST http://localhost:3000/api/repository-gateway/documents \
  -H "Content-Type: application/json" \
  -d '{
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
    "documentContent": "## Introduction\n\nThis document defines the MVP scope for the Revenue Generation sub-module.\n\n## Scope\n\n- Revenue stream identification\n- Initial categorisation logic\n- API contract for revenue data ingestion"
  }'
```

**Expected (HTTP 201):**
- `document.documentId` = `"MOSS-CAT-901-SPEC-001__v1.0"`
- `document.storagePath` = `"storage/repository/physical-risk/moss/technical-specifications/specification/MOSS-CAT-901-SPEC-001/v1.0/"`
- `document.sectionKey` = `"technical-specifications"`
- `storedFiles.documentPath` and `storedFiles.metadataPath` both present
- `indexUpdated` = `true`
- `masterDocumentIndexPath` = `"storage/repository/physical-risk/moss/master-document-index/master-document-index.json"`
- `versionRegisterUpdated` = `true`
- `versionRegisterPath` = `"storage/repository/physical-risk/moss/version-register/version-register.json"`
- `relationshipsUpdated` = `false` (no relationships supplied in this example)
- `relationshipCount` = `0`
- `auditLogged` = `true`
- `auditLogPath` = `"storage/repository/physical-risk/moss/audit-log/audit-log.json"`

**Files written to disk:**
```
storage/repository/physical-risk/moss/technical-specifications/specification/MOSS-CAT-901-SPEC-001/v1.0/document.md
storage/repository/physical-risk/moss/technical-specifications/specification/MOSS-CAT-901-SPEC-001/v1.0/metadata.json
storage/repository/physical-risk/moss/master-document-index/master-document-index.json
storage/repository/physical-risk/moss/master-document-index/master-document-index.md
storage/repository/physical-risk/moss/version-register/version-register.json
storage/repository/physical-risk/moss/version-register/version-register.md
storage/repository/physical-risk/moss/document-relationships/document-relationships.json
storage/repository/physical-risk/moss/document-relationships/document-relationships.md
storage/repository/physical-risk/moss/audit-log/audit-log.json
storage/repository/physical-risk/moss/audit-log/audit-log.md
```

**Note:** Add `"relationships": [{ "targetDocumentCode": "...", "relationshipType": "references" }]` to the payload to create relationship records. `relationships` is optional.

---

## 3. Check Registry Governance Validation

```bash
curl http://localhost:3000/api/repository-gateway/governance/registry-validation
```

**Expected (HTTP 200):**
- `data.valid` = `true`
- `data.errors` = `[]`
- `data.projectCount` = `1`
- `data.validatedAt` present

---

## 4. Read Governance State via API

```bash
# List all projects
curl http://localhost:3000/api/repository-gateway/governance/projects

# Get project by ID
curl http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss

# Master Document Index
curl http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/master-document-index

# Version Register
curl http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/version-register

# Document Relationships (all)
curl http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/document-relationships

# Document Relationships (filtered)
curl "http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/document-relationships?sourceDocumentCode=MOSS-CAT-901-SPEC-001&relationshipType=references"

# Audit Log (all)
curl http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/audit-log

# Audit Log (filtered)
curl "http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/audit-log?eventType=document_stored&eventStatus=success"

# Unknown project — returns 404
curl http://localhost:3000/api/repository-gateway/governance/projects/unknown-project
```

---

## 5. Submit a Second Approved Version

```bash
curl -X POST http://localhost:3000/api/repository-gateway/documents \
  -H "Content-Type: application/json" \
  -d '{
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
    "version": "v1.1",
    "status": "approved",
    "sourcePlatform": "chatgpt",
    "createdBy": "John Smith",
    "approvedBy": "Jane Doe",
    "dateCreated": "2026-07-02",
    "dateApproved": "2026-07-02",
    "tags": ["revenue", "specification", "mvp"],
    "summary": "Updated MVP scope — adds API contract details.",
    "documentContent": "## Introduction\n\nUpdated specification — v1.1 adds API contract details."
  }'
```

**Expected:** HTTP 201, new folder `v1.1/` created alongside `v1.0/`.

---

## 4. Attempt to Overwrite an Existing Approved Version (Conflict)

Re-submit the same payload from test 2 (same `documentCode` + `version: "v1.0"`).

**Expected (HTTP 409):**
```json
{
  "message": "Version conflict — folder already exists for this approved version",
  "storagePath": "storage/repository/.../v1.0/",
  "hint": "Increment the version (e.g. v1.1) to create a new approved entry"
}
```

---

## 5. Submit a Draft Document

```bash
curl -X POST http://localhost:3000/api/repository-gateway/documents \
  -H "Content-Type: application/json" \
  -d '{
    "documentTitle": "Hazard Assessment Framework — Draft",
    "documentCode": "MOSS-HAZ-001-GUIDE-001",
    "projectName": "MOSS Lean Revenue MVP",
    "clientName": "MOSS Internal",
    "moduleCode": "MOSS-HAZ",
    "moduleName": "Hazard Assessment Module",
    "subModuleCode": "001",
    "subModuleName": "Framework Definition",
    "chapterCode": "hazard-framework",
    "chapterName": "Hazard Assessment Framework",
    "documentType": "guide",
    "version": "v0.1",
    "status": "draft",
    "sourcePlatform": "manual",
    "createdBy": "John Smith",
    "dateCreated": "2026-07-02",
    "tags": ["hazard", "draft"],
    "summary": "Initial draft of the hazard assessment framework."
  }'
```

**Expected (HTTP 201):**
- `document.storagePath` = `null`
- `storedFiles` is absent
- No files written to disk
- Message: `"Document submitted with status \"draft\" — document remains outside the official repository until approved."`

---

## 6. Validation Error — Missing Required Field

```bash
curl -X POST http://localhost:3000/api/repository-gateway/documents \
  -H "Content-Type: application/json" \
  -d '{
    "documentTitle": "",
    "documentCode": "MOSS-CAT-901-SPEC-001",
    "status": "approved",
    "version": "v1.0"
  }'
```

**Expected (HTTP 400):**
```json
{
  "message": "Validation failed — document not created",
  "errors": ["documentTitle is required", "projectName is required", "..."]
}
```

---

## 7. Validation Error — Invalid Status

```bash
curl -X POST http://localhost:3000/api/repository-gateway/documents \
  -H "Content-Type: application/json" \
  -d '{ "...all fields...", "status": "published" }'
```

**Expected (HTTP 400):**
```json
{
  "errors": ["status must be one of: draft, review, approved, archived"]
}
```

---

## 8. Validation Error — Invalid Version Format

```bash
curl -X POST http://localhost:3000/api/repository-gateway/documents \
  -H "Content-Type: application/json" \
  -d '{ "...all fields...", "version": "1.0", "status": "approved" }'
```

**Expected (HTTP 400):**
```json
{
  "errors": ["version format is invalid: \"1.0\". Must match vMAJOR.MINOR (e.g. v0.1, v1.0, v2.0)"]
}
```

---

## 9. Validation Error — Approved Document Missing documentContent

```bash
curl -X POST http://localhost:3000/api/repository-gateway/documents \
  -H "Content-Type: application/json" \
  -d '{
    "...all required fields...",
    "status": "approved",
    "version": "v1.0",
    "approvedBy": "Jane Doe",
    "dateApproved": "2026-07-02"
  }'
```

**Expected (HTTP 400):**
```json
{
  "errors": ["documentContent is required when status is approved"]
}
```

---

## 10. List All Stored Documents

```bash
curl http://localhost:3000/api/repository-gateway/documents
```

**Expected:**
```json
{
  "success": true,
  "data": {
    "message": "Found 2 document(s) in the repository",
    "total": 2,
    "documents": [...]
  }
}
```

---

## 11. Filter Documents

**By moduleCode:**
```bash
curl "http://localhost:3000/api/repository-gateway/documents?moduleCode=MOSS-CAT"
```

**By documentType:**
```bash
curl "http://localhost:3000/api/repository-gateway/documents?documentType=specification"
```

**By sourcePlatform:**
```bash
curl "http://localhost:3000/api/repository-gateway/documents?sourcePlatform=chatgpt"
```

**By version:**
```bash
curl "http://localhost:3000/api/repository-gateway/documents?version=v1.0"
```

**By tag:**
```bash
curl "http://localhost:3000/api/repository-gateway/documents?tag=revenue"
```

**By documentTitle (partial, case-insensitive):**
```bash
curl "http://localhost:3000/api/repository-gateway/documents?documentTitle=revenue"
```

**Multiple filters:**
```bash
curl "http://localhost:3000/api/repository-gateway/documents?moduleCode=MOSS-CAT&version=v1.0"
```

---

## 12. Retrieve Document by ID

```bash
curl http://localhost:3000/api/repository-gateway/documents/MOSS-CAT-901-SPEC-001__v1.0
```

**Expected:** Full metadata, no `documentContent` field.

---

## 13. Retrieve Document with Content

```bash
curl "http://localhost:3000/api/repository-gateway/documents/MOSS-CAT-901-SPEC-001__v1.0?includeContent=true"
```

**Expected:** Full metadata plus `documentContent` field containing the raw markdown from `document.md`.

---

## 14. Document Not Found

```bash
curl http://localhost:3000/api/repository-gateway/documents/MOSS-CAT-999-SPEC-001__v9.9
```

**Expected (HTTP 404):**
```json
{
  "message": "Document not found: MOSS-CAT-999-SPEC-001__v9.9"
}
```

---

## Postman Setup

1. Create a new collection: **MOSS Repository Gateway v1**
2. Set collection variable: `baseUrl` = `http://localhost:3000/api`
3. Import each curl example above as a new request
4. For POST requests, set Body → raw → JSON
5. Use the approved payload from test 2 as your primary test fixture

---

## Running Automated Tests

```powershell
# Run all tests
npm test --workspace=apps/api

# Run in watch mode
npm run test:watch --workspace=apps/api
```

**Expected output:**
```
Test Suites: 3 passed, 3 total
Tests:       77 passed, 77 total
```
