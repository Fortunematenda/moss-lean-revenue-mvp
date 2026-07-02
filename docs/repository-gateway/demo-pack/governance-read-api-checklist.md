# RFP-001 Governance Read API — Verification Checklist

**Base URL:** `http://localhost:3000/api/repository-gateway`

Verify each endpoint in order after running the smoke test.

---

## 1. Registry Validation

**Endpoint:** `GET /governance/registry-validation`

**Purpose:** Verify that the Project Registry passes all 36 governance rules.

**PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/registry-validation" -Method Get
```

**What to check:**
- [ ] `success: True`
- [ ] `data.valid: True`
- [ ] `data.errors` is empty array
- [ ] `data.projectCount: 1`
- [ ] `data.validatedAt` is a valid ISO timestamp

---

## 2. List All Projects

**Endpoint:** `GET /governance/projects`

**Purpose:** Confirm all projects are visible in the registry.

**PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects" -Method Get
```

**What to check:**
- [ ] `success: True`
- [ ] `data.projectCount: 1`
- [ ] `data.projects[0].projectId: physical-risk-moss`
- [ ] `data.projects[0].repositoryProvider: local`
- [ ] `data.projects[0].sections` contains at least 19 entries

---

## 3. Get Single Project

**Endpoint:** `GET /governance/projects/physical-risk-moss`

**Purpose:** Confirm full project config is accessible.

**PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss" -Method Get
```

**What to check:**
- [ ] `success: True`
- [ ] `data.project.projectId: physical-risk-moss`
- [ ] `data.project.repositoryRoot: storage/repository/physical-risk/moss`
- [ ] `data.project.allowedSources` includes `chatgpt`
- [ ] `data.project.allowedFileTypes` includes `md`

**Unknown project returns 404:**
```powershell
try {
    Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects/bad-project-id" -Method Get
} catch {
    $_.Exception.Response.StatusCode  # Should be 404
}
```

- [ ] Returns HTTP 404

---

## 4. Master Document Index

**Endpoint:** `GET /governance/projects/physical-risk-moss/master-document-index`

**Purpose:** Verify that all approved demo documents are indexed.

**PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/master-document-index" -Method Get
```

**What to check:**
- [ ] `success: True`
- [ ] `data.index.totalDocuments` is 3 or more (after full smoke test)
- [ ] `data.index.entries` contains `MOSS-DEMO-SPEC-001__v1.0`
- [ ] `data.index.entries` contains `MOSS-DEMO-SPEC-001__v2.0`
- [ ] `data.index.entries` contains `MOSS-DEMO-DEC-001__v1.0`
- [ ] Each entry has `sectionKey`, `storagePath`, `documentType`
- [ ] Draft document `MOSS-DEMO-DRAFT-001` is **NOT** in entries
- [ ] `data.path` contains `master-document-index.json`

---

## 5. Version Register

**Endpoint:** `GET /governance/projects/physical-risk-moss/version-register`

**Purpose:** Verify version grouping and `latestVersion` tracking.

**PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/version-register" -Method Get
```

**What to check:**
- [ ] `success: True`
- [ ] `data.register.documents` contains entry for `MOSS-DEMO-SPEC-001`
- [ ] That entry has `versions` with both `v1.0` and `v2.0`
- [ ] `latestVersion: v2.0`
- [ ] `totalVersions: 2`
- [ ] `data.register.documents` contains entry for `MOSS-DEMO-DEC-001`
- [ ] `MOSS-DEMO-DEC-001` has `latestVersion: v1.0`
- [ ] Draft `MOSS-DEMO-DRAFT-001` is **NOT** in register
- [ ] `data.path` contains `version-register.json`

---

## 6. Document Relationships

**Endpoint:** `GET /governance/projects/physical-risk-moss/document-relationships`

**Purpose:** Verify that the `implements` relationship between SPEC-001 and DEC-001 was recorded.

**PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/document-relationships" -Method Get
```

**What to check:**
- [ ] `success: True`
- [ ] `data.register.relationships` contains at least 1 entry
- [ ] Relationship has `sourceDocumentCode: MOSS-DEMO-SPEC-001`
- [ ] Relationship has `targetDocumentCode: MOSS-DEMO-DEC-001`
- [ ] `relationshipType: implements`
- [ ] Target fields are enriched: `targetDocumentTitle`, `targetSectionKey`

**Filter by relationshipType:**
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/document-relationships?relationshipType=implements" -Method Get
```

- [ ] Filtered response returns only `implements` relationships
- [ ] `data.totalRelationships: 1`

---

## 7. Audit Log

**Endpoint:** `GET /governance/projects/physical-risk-moss/audit-log`

**Purpose:** Verify that the complete audit trail has been recorded.

**PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/audit-log" -Method Get
```

**What to check:**
- [ ] `success: True`
- [ ] `data.auditLog.events` has many entries (8 events per approved submission + 4 for draft)
- [ ] `document_received` events present for all submissions
- [ ] `document_stored` events present for approved submissions only
- [ ] `draft_or_review_skipped_storage` present for draft submission
- [ ] `submission_completed` present for all submissions
- [ ] `relationships_updated` present for the relationship payload submission
- [ ] Each event has `timestamp`, `eventType`, `eventStatus`, `documentCode`, `message`
- [ ] `data.path` contains `audit-log.json`

**Filter by eventType:**
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/audit-log?eventType=document_stored" -Method Get
```

- [ ] Returns only `document_stored` events
- [ ] Count matches number of approved submissions

**Filter by documentCode:**
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/audit-log?documentCode=MOSS-DEMO-SPEC-001" -Method Get
```

- [ ] Returns only events for `MOSS-DEMO-SPEC-001`

---

## Checklist Summary

| # | Endpoint | Pass? |
|---|----------|-------|
| 1 | `GET /governance/registry-validation` | ☐ |
| 2 | `GET /governance/projects` | ☐ |
| 3 | `GET /governance/projects/physical-risk-moss` | ☐ |
| 3b | Unknown project returns 404 | ☐ |
| 4 | `GET /governance/.../master-document-index` | ☐ |
| 5 | `GET /governance/.../version-register` | ☐ |
| 6 | `GET /governance/.../document-relationships` | ☐ |
| 6b | Relationship filter works | ☐ |
| 7 | `GET /governance/.../audit-log` | ☐ |
| 7b | Audit log filters work | ☐ |
