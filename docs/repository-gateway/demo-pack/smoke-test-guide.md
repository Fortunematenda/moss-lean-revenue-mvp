# RFP-001 Repository Gateway — Smoke Test Guide

**Shell:** Windows PowerShell
**API Base URL:** `http://localhost:3000/api/repository-gateway`
**Payload directory:** `docs/repository-gateway/demo-pack/sample-payloads/`

---

## Prerequisites

> **Windows PowerShell note:** All POST commands use `[System.IO.File]::ReadAllText(..., UTF8)` instead of `Get-Content -Raw`. This ensures special characters (e.g. em-dash `—` in document titles) are encoded correctly. Using `Get-Content -Raw` with `ContentType: application/json` will fail with a JSON parse error.

1. Set environment variables in `.env` at monorepo root:
   ```
   REPOSITORY_STORAGE_ROOT=storage/repository
   PROJECT_REGISTRY_PATH=storage/project-registry.json
   ```
2. Start the API:
   ```powershell
   npm run dev --workspace=apps/api
   ```
3. Wait for:
   ```
   MOSS API running on http://localhost:3000/api
   ```

---

## Step 1 — Health Check

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/health" -Method Get
```

**Expected:**
- `success: True`

---

## Step 2 — Registry Validation

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/registry-validation" -Method Get
```

**Expected:**
- `data.valid: True`
- `data.errors` is empty
- `data.projectCount: 1`

---

## Step 3 — List Projects

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects" -Method Get
```

**Expected:**
- `data.projectCount: 1`
- `data.projects[0].projectId: physical-risk-moss`

---

## Step 4 — Submit Approved Specification v1

```powershell
$payload = [System.IO.File]::ReadAllText("docs\repository-gateway\demo-pack\sample-payloads\approved-specification-v1.json", [System.Text.Encoding]::UTF8)
$response = Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/documents" -Method Post -Body $payload -ContentType "application/json; charset=utf-8"
$response.data
```

**Expected:**
- `document.documentId: MOSS-DEMO-SPEC-001__v1.0`
- `indexUpdated: True`
- `versionRegisterUpdated: True`
- `auditLogged: True`
- `storedFiles.documentPath` contains `technical-specifications`

---

## Step 5 — Submit Approved Decision Record v1

> Submit before the relationship payload so the target document is in the Master Document Index.

```powershell
$payload = [System.IO.File]::ReadAllText("docs\repository-gateway\demo-pack\sample-payloads\approved-decision-record-v1.json", [System.Text.Encoding]::UTF8)
$response = Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/documents" -Method Post -Body $payload -ContentType "application/json; charset=utf-8"
$response.data
```

**Expected:**
- `document.documentId: MOSS-DEMO-DEC-001__v1.0`
- `storedFiles.documentPath` contains `decisions`
- `auditLogged: True`

---

## Step 6 — Submit Specification v2 with Relationship

```powershell
$payload = [System.IO.File]::ReadAllText("docs\repository-gateway\demo-pack\sample-payloads\approved-specification-with-relationship.json", [System.Text.Encoding]::UTF8)
$response = Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/documents" -Method Post -Body $payload -ContentType "application/json; charset=utf-8"
$response.data
```

**Expected:**
- `document.documentId: MOSS-DEMO-SPEC-001__v2.0`
- `relationshipsUpdated: True`
- `relationshipCount: 1`

> **If you already submitted v2 in an earlier test**, you will receive a 409 conflict. Either use a fresh demo environment or change the version in the payload.

---

## Step 7 — Submit Draft Document

```powershell
$payload = [System.IO.File]::ReadAllText("docs\repository-gateway\demo-pack\sample-payloads\draft-document.json", [System.Text.Encoding]::UTF8)
$response = Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/documents" -Method Post -Body $payload -ContentType "application/json; charset=utf-8"
$response.data
```

**Expected:**
- `document.status: draft`
- No `storedFiles` path (storage skipped)
- `auditLogged: True`

---

## Step 8 — Read Master Document Index

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/master-document-index" -Method Get
```

**Expected:**
- `data.index.entries` contains `MOSS-DEMO-SPEC-001__v2.0` and `MOSS-DEMO-DEC-001__v1.0`
- `data.index.totalDocuments` is 2 or more

---

## Step 9 — Read Version Register

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/version-register" -Method Get
```

**Expected:**
- `data.register.documents` contains an entry for `MOSS-DEMO-SPEC-001`
- That entry has `versions` array with both `v1.0` and `v2.0`
- `latestVersion: v2.0`

---

## Step 10 — Read Document Relationships

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/document-relationships" -Method Get
```

**Expected:**
- `data.register.relationships` contains one entry
- `sourceDocumentCode: MOSS-DEMO-SPEC-001`
- `targetDocumentCode: MOSS-DEMO-DEC-001`
- `relationshipType: implements`

---

## Step 11 — Read Document Relationships with Filter

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/document-relationships?relationshipType=implements" -Method Get
```

**Expected:**
- Only `implements` relationships returned
- `data.totalRelationships: 1`

---

## Step 12 — Read Audit Log

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/audit-log" -Method Get
```

**Expected:**
- `data.auditLog.events` contains multiple events
- Events include `document_received`, `metadata_validated`, `route_resolved`, `document_stored`, `submission_completed`
- Draft document shows `draft_or_review_skipped_storage`

---

## Step 13 — Read Audit Log with Filters

```powershell
# Filter by eventType
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/audit-log?eventType=document_stored" -Method Get

# Filter by eventStatus
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/audit-log?eventStatus=success" -Method Get

# Filter by documentCode
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/audit-log?documentCode=MOSS-DEMO-SPEC-001" -Method Get
```

**Expected:**
- Filters reduce the `events` array to matching entries only
- `data.totalEvents` reflects the filtered count

---

## Step 14 — Unknown Project (404 Check)

```powershell
try {
    Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects/unknown-project" -Method Get
} catch {
    $_.Exception.Response.StatusCode
}
```

**Expected:**
- HTTP 404 `NotFound`

---

## Step 15 — Run All Tests

```powershell
npm test --workspace=apps/api
```

**Expected:**
```
Test Suites: 11 passed, 11 total
Tests:       442 passed, 442 total
```

---

## Viewing Files on Disk

After completing Steps 4–7, inspect the generated files:

```powershell
# List stored documents
Get-ChildItem -Path "storage\repository\physical-risk\moss" -Recurse -Name

# View Master Document Index
Get-Content "storage\repository\physical-risk\moss\master-document-index\master-document-index.md"

# View Version Register
Get-Content "storage\repository\physical-risk\moss\version-register\version-register.md"

# View Audit Log
Get-Content "storage\repository\physical-risk\moss\audit-log\audit-log.md"
```
