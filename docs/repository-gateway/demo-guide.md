# Repository Gateway v1 — Demo Guide

## What This Is

Repository Gateway v1 is the first proprietary MOSS component. It captures, validates, versions and stores approved MOSS knowledge assets — methodology documents, specifications, proposals and reports — into a structured local repository.

It provides:
- Full metadata validation (20 required fields)
- Approved-only official storage (draft and review are validated but not stored)
- Stable `documentId` generation (`documentCode__version`)
- Structured local file storage (`document.md` + `metadata.json`)
- Document listing and search with 10 filter fields
- Document detail retrieval with optional full content
- Admin Web UI for all operations

---

## How to Run the Demo

### Prerequisites

Ensure `REPOSITORY_STORAGE_ROOT` is set in your `.env` (monorepo root):
```
REPOSITORY_STORAGE_ROOT=storage/repository
```

Ensure `NEXT_PUBLIC_API_URL` is set in `apps/admin-web/.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

### Terminal 1 — Start the API

```powershell
npm run dev --workspace=apps/api
```

Expected output:
```
MOSS API running on http://localhost:3000/api
```

### Terminal 2 — Start the Admin Web

```powershell
npm run dev --workspace=apps/admin-web
```

Expected output:
```
▲ Next.js 15.3.6
- Local: http://localhost:3001
✓ Ready in 2.5s
```

### Open in Browser

```
http://localhost:3001
```

---

## Demo Script

### Step 1 — Open the Admin UI

Navigate to `http://localhost:3001`.

**What to show:**
- MOSS Admin top navigation bar
- Page heading: MOSS Repository Gateway v1
- Description: "Approved-only document storage..."
- API Status card showing **API Online**

**What to say:**
> "This is the MOSS Repository Gateway Admin UI. It connects directly to the NestJS API running on port 3000. The green indicator confirms the API is live."

---

### Step 2 — Confirm API Online

Point to the API Status card at the top of the page.

**What to show:**
- Green dot with label **API Online**

**What to say:**
> "The UI checks the API health on load. If the API is offline, it shows red. This gives us immediate visibility into whether the backend is available before attempting any operations."

---

### Step 3 — Create an Approved Document

Fill in the Submit Document form on the left. Most fields are pre-populated with defaults.

**Required fields to fill:**
- **Document Title:** `MOSS Revenue Generation MVP — Executive Specification`
- **Document Code:** `MOSS-CAT-901-SPEC-001`
- **Summary:** `Defines the MVP scope for the Revenue Generation sub-module.`
- **Document Content:** (paste any text or use the sample below)

Sample content:
```
## Introduction

This specification defines the MVP scope for the Revenue Generation sub-module.

## Scope
- Revenue stream identification
- Initial categorisation logic
- API contract for revenue data ingestion
```

**Leave defaults for:**
- Project Name, Client Name, Module Code, Module Name, Sub-Module Code, Sub-Module Name, Chapter Code, Chapter Name, Document Type, Version, Status (approved), Source Platform, Created By, Approved By, Dates

**Click Submit Document.**

**What to show after submit:**
- Green success banner: "Document submitted with status approved — stored in repository"
- `documentId`: `MOSS-CAT-901-SPEC-001__v1.0`
- `storagePath`: `storage/repository/physical-risk/moss/modules/MOSS-CAT/901/revenue-generation-mvp/specification/v1.0/`

**What to say:**
> "The API validated all 20 metadata fields, generated a stable document ID, and wrote two files to the repository: `document.md` containing the formatted content, and `metadata.json` containing all metadata. The storage path encodes the document's classification — module, sub-module, chapter, type, and version."

---

### Step 4 — Show the Generated documentId

Point to the success banner.

**What to show:**
- `documentId: MOSS-CAT-901-SPEC-001__v1.0`
- Storage path below it

**What to say:**
> "Every approved document gets a stable, deterministic ID: document code double-underscore version. This ID is used for retrieval and will eventually be used by the diagnostic and reporting engines to reference specific knowledge assets."

---

### Step 5 — Show the Document List

The Documents section on the right refreshes automatically after a successful submit.

**What to show:**
- Table with columns: Document ID, Title, Code, Version, Status, Source, Storage Path, Action
- The newly submitted document appears as a row
- Status badge shows **approved** in green

**What to say:**
> "The repository lists all approved documents stored on disk. The storage path column shows where each document lives in the file system. Long paths are truncated — hover to see the full path."

---

### Step 6 — Search and Filter

Use the filter inputs above the table.

**Demo filter 1 — by Module Code:**
- Type `MOSS-CAT` in the Module Code field
- Click Search

**Demo filter 2 — by Document Type:**
- Clear filters, type `specification` in Document Type
- Click Search

**Demo filter 3 — by partial title:**
- Clear filters, type `revenue` in the Title field
- Click Search

**What to say:**
> "The search supports 7 filter fields. Title matching is partial and case-insensitive. Filters are combined — you can narrow by module code and version simultaneously."

---

### Step 7 — Open the View Modal

Click the **View →** button on any document row.

**What to show:**
- Modal opens with full document metadata
- Sections: Identity, Classification, People & Dates, Summary & Tags, Storage Path, Document Content
- Document content shown in the monospace content box

**What to say:**
> "The detail view shows all 20 metadata fields plus the full document content retrieved from `document.md`. The content is fetched on demand — it is not loaded until the user clicks View, keeping the list fast."

---

### Step 8 — Explain the Approved-Only Rule

Navigate back to the form and change **Status** to `draft`.

Submit a document with status `draft`.

**What to show:**
- Success banner appears but with a different message
- `storagePath` is absent or null
- No entry appears in the document list

**What to say:**
> "Draft and review documents pass all validation but are never written to the official repository path. Only approved documents enter the repository. This enforces the MOSS quality gate — no unapproved knowledge asset can contaminate the official repository."

---

### Step 9 — Demonstrate Version Conflict Protection

Re-submit the same approved document with the same `documentCode` and `version`.

**What to show:**
- Red error banner: `Version conflict — folder already exists for this approved version`

**What to say:**
> "Approved versions are immutable. Resubmitting the same document code and version is rejected with a 409 conflict. To update a document, increment the version — for example, from v1.0 to v1.1."

---

## What to Tell Wayne

> **Repository Gateway v1 is the first proprietary MOSS component.**
>
> It captures approved MOSS knowledge assets — specifications, guides, proposals, reports and methodology documents — and stores them in a structured, versioned local repository.
>
> Every document is validated against 20 required metadata fields before it can enter the repository. Only approved documents are stored. Draft and review documents are tracked but kept outside the official repository path until they reach approval.
>
> Each stored document is assigned a stable Document ID that encodes its code and version. This ID will be used by future MOSS components — the Executive Diagnostic Engine, the Scoring Engine, and the Report Generator — to reference specific approved knowledge assets as inputs to diagnostic and reporting workflows.
>
> Repository Gateway v1 establishes the knowledge foundation of the MOSS platform. Everything we build next sits on top of this repository.

---

## Verification Commands

```powershell
# Confirm API tests pass
npm test --workspace=apps/api
# Expected: 78 tests passing

# Confirm build passes
npm run build
# Expected: all packages build cleanly
```

---

## Storage Output Example

After submitting an approved document, the following files are created on disk:

```
storage/repository/physical-risk/moss/modules/
  MOSS-CAT/
    901/
      revenue-generation-mvp/
        specification/
          v1.0/
            document.md      ← full formatted markdown + content
            metadata.json    ← all 20 metadata fields + documentId + storagePath + createdAt
```

### metadata.json example

```json
{
  "documentId": "MOSS-CAT-901-SPEC-001__v1.0",
  "documentTitle": "MOSS Revenue Generation MVP — Executive Specification",
  "documentCode": "MOSS-CAT-901-SPEC-001",
  "version": "v1.0",
  "status": "approved",
  "moduleCode": "MOSS-CAT",
  "subModuleCode": "901",
  "chapterCode": "revenue-generation-mvp",
  "documentType": "specification",
  "sourcePlatform": "chatgpt",
  "storagePath": "storage/repository/physical-risk/moss/modules/MOSS-CAT/901/revenue-generation-mvp/specification/v1.0/",
  "createdAt": "2026-07-02T15:00:00.000Z"
}
```
