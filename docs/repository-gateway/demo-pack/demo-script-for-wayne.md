# Repository Gateway — Live Demo Script for Wayne

**Audience:** Wayne / Physical Risk Consultancy
**Duration:** ~20 minutes
**Prerequisites:** API running on port 3000 (`npm run dev --workspace=apps/api`)

---

## Opening — What the Repository Gateway Is (and Is Not)

> "Before we start, I want to be clear about what this is. The Repository Gateway is **middleware** — it sits between your team and your knowledge repository. It is not a document management system, not a CMS, and not a knowledge base. It is the controlled entry point that validates, classifies, routes and stores approved MOSS knowledge assets. Everything in the repository has been through this gateway."

> "It does three things extremely well: it enforces quality gates before anything enters the repository, it keeps a full audit trail of every decision and every document submission, and it makes the repository state inspectable through a clean API."

> "Notion integration is a future layer. We have deliberately left the routing engine and storage adapter separate so Notion can be plugged in without changing the core gateway API. Today, everything lives locally so you can see and verify the exact files on disk."

---

## Step 1 — Show the Project Registry

**Command:**
```
GET http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss
```

**What to show:**
- `projectId: physical-risk-moss`
- `repositoryProvider: local`
- `repositoryRoot: storage/repository/physical-risk/moss`
- List of 19 sections including `technical-specifications`, `decisions`, `master-document-index`, `version-register`
- `allowedSources` — the platforms allowed to submit documents
- `allowedFileTypes` — `md`, `json`, `docx`, `pdf`, `txt`

**What to say:**
> "Every project has a Project Registry entry. It defines where documents live, which sections exist, which source platforms are permitted, and what routing rules apply. Nothing is hardcoded — if we add a new project for another client, we add a new entry here."

---

## Step 2 — Validate the Registry

**Command:**
```
GET http://localhost:3000/api/repository-gateway/governance/registry-validation
```

**What to show:**
- `valid: true`
- `errors: []`
- `warnings: []`
- `projectCount: 1`

**What to say:**
> "Before we submit anything, we can verify that the Project Registry is correctly configured. This checks 36 governance rules — are all required sections present? Are routing rules pointing to valid sections? Are allowed sources properly defined? Everything is clean."

---

## Step 3 — Submit Approved Specification v1

**Payload:** `sample-payloads/approved-specification-v1.json`

**Command:**
```
POST http://localhost:3000/api/repository-gateway/documents
```

**What to show in the response:**
- `message: Document submitted with status approved — stored in repository`
- `document.documentId: MOSS-DEMO-SPEC-001__v1.0`
- `storedFiles.documentPath` — the exact path on disk
- `indexUpdated: true` + `masterDocumentIndexPath`
- `versionRegisterUpdated: true` + `versionRegisterPath`
- `auditLogged: true` + `auditLogPath`

**What to say:**
> "One API call does a lot. The gateway validated all 20 metadata fields, resolved the storage section using the routing engine — `specification` maps to `technical-specifications` — wrote the document and metadata to disk, updated the Master Document Index, updated the Version Register, and recorded a complete audit trail. All automatically."

---

## Step 4 — Show the Storage Path on Disk

**What to show:**
```
storage/repository/physical-risk/moss/technical-specifications/specification/MOSS-DEMO-SPEC-001/v1.0/
  document.md
  metadata.json
```

**What to say:**
> "The storage path is deterministic. Section key, document type, document code, version — every component of the path comes from the metadata. There is no ambiguity about where anything lives. `document.md` contains the full formatted content. `metadata.json` contains all 20 metadata fields plus the generated `documentId`, routing metadata and timestamps."

---

## Step 5 — Submit Version 2

**Payload:** `sample-payloads/approved-specification-v2.json`

**What to show in the response:**
- `document.documentId: MOSS-DEMO-SPEC-001__v2.0`
- Different storage path: `.../v2.0/`
- `versionRegisterUpdated: true`

**What to say:**
> "Submitting a new version does not overwrite version 1. Both versions coexist in the repository. The Version Register now has MOSS-DEMO-SPEC-001 with two entries: v1.0 and v2.0, with v2.0 flagged as the latest version."

---

## Step 6 — Show the Version Register

**Command:**
```
GET http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/version-register
```

**What to show:**
- `documents` array with `MOSS-DEMO-SPEC-001`
- Both versions listed: `v1.0` and `v2.0`
- `latestVersion: v2.0`
- `totalVersions: 2`

**What to say:**
> "The Version Register groups document versions by document code. We can see at a glance that MOSS-DEMO-SPEC-001 has two approved versions, and the latest is v2.0. This is machine-readable — future reporting engines can query this to understand the version history of any document."

---

## Step 7 — Submit the Decision Record

**Payload:** `sample-payloads/approved-decision-record-v1.json`

**What to show:**
- Routes to `decisions` section (different from `technical-specifications`)
- `storedFiles.documentPath` contains `/decisions/`

**What to say:**
> "The routing engine uses `documentType` to resolve the section. `decision-record` maps to the `decisions` section. The same gateway handles all document types — specifications, decision records, procedures, research, guides — each going to the correct section automatically."

---

## Step 8 — Submit Specification with Relationship

**Payload:** `sample-payloads/approved-specification-with-relationship.json`

> **Note:** This submits MOSS-DEMO-SPEC-001 v2.0 again. If that version already exists from Step 5, you will see a 409 conflict. Use this payload in place of Step 5 if running a fresh demo, or demonstrate the conflict first before resetting.

**What to show in the response:**
- `relationshipsUpdated: true`
- `relationshipCount: 1`
- `documentRelationshipsPath`

**What to say:**
> "This submission includes an optional `relationships` field. It declares that this specification *implements* the decision record MOSS-DEMO-DEC-001 v1.0 — the decision we just stored. The gateway enriches the relationship with target document metadata from the Master Document Index and writes it to the Document Relationships register."

---

## Step 9 — Show the Document Relationships Register

**Command:**
```
GET http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/document-relationships
```

**With filter:**
```
GET http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/document-relationships?relationshipType=implements
```

**What to show:**
- Source: `MOSS-DEMO-SPEC-001`, target: `MOSS-DEMO-DEC-001`
- `relationshipType: implements`
- Enriched target fields: `targetDocumentTitle`, `targetSectionKey`, `targetStoragePath`

**What to say:**
> "The relationship is enriched automatically. The gateway looked up MOSS-DEMO-DEC-001 in the Master Document Index and filled in the title, section and storage path. We can now query relationships by type, by source, or by target. This is the foundation for future cross-document traceability."

---

## Step 10 — Submit the Draft Document

**Payload:** `sample-payloads/draft-document.json`

**What to show:**
- `message` mentions `draft` status
- `storedFiles` is absent — no files were written
- Response still contains `auditLogged: true`

**What to say:**
> "Draft documents pass full validation but are never written to the repository. The approved-only rule is enforced unconditionally. The audit log still records a `draft_or_review_skipped_storage` event — we always know what happened, even when nothing was stored."

---

## Step 11 — Show the Master Document Index

**Command:**
```
GET http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/master-document-index
```

**What to show:**
- `entries` array with all three approved documents
- Each entry: `documentId`, `documentCode`, `documentTitle`, `documentType`, `version`, `sectionKey`, `storagePath`
- `totalDocuments: 3` (or 4 if relationship payload was submitted separately)

**What to say:**
> "The Master Document Index is a single searchable record of every approved document in this project's repository. It is updated automatically on every approved submission. Future search, diagnostic and reporting tools will query this index."

---

## Step 12 — Show the Audit Log

**Command:**
```
GET http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/audit-log
```

**With filter:**
```
GET http://localhost:3000/api/repository-gateway/governance/projects/physical-risk-moss/audit-log?eventType=document_stored
```

**What to show:**
- Full sequence of events: `document_received` → `metadata_validated` → `route_resolved` → `document_stored` → `master_index_updated` → `version_register_updated` → `relationships_updated` → `submission_completed`
- Draft document shows `draft_or_review_skipped_storage`
- Each event has: timestamp, eventType, eventStatus, documentCode, message

**What to say:**
> "Every action is audited. For every approved document, we record eight events from receipt to completion. For drafts, we record the skipped-storage event. If anything fails, a failure event is recorded and the original error is still thrown. This is not a log we added as an afterthought — it is built into the gateway pipeline."

---

## Closing Statement

> "What you are looking at is the foundation layer of the MOSS knowledge infrastructure. Phases 1 through 9 are complete and tested with 442 passing tests. The gateway validates, routes, stores, indexes, versions, links and audits — everything automatically, every time."

> "Notion integration is the next controlled integration layer. The routing engine already uses an adapter pattern so Notion can be introduced without changing the API contract or the storage schema. When we connect Notion, documents can be pushed there in parallel or as the primary store — the choice is a configuration, not a rebuild."

> "The Admin Web UI is backward compatible throughout. We have not changed a single endpoint, payload field, or response contract. Everything we built today sits alongside what was already working."
