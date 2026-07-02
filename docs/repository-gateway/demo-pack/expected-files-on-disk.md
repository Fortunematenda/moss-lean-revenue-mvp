# RFP-001 Demo — Expected Files on Disk

After completing the full smoke test, the following files should exist on disk.

**Base path:** `storage/repository/physical-risk/moss/`

---

## Stored Documents

### MOSS-DEMO-SPEC-001 — Specification

```
storage/repository/physical-risk/moss/
  technical-specifications/
    specification/
      MOSS-DEMO-SPEC-001/
        v1.0/
          document.md          ← Full formatted Markdown content
          metadata.json        ← All 20 metadata fields + documentId + storagePath + routing metadata
        v2.0/
          document.md
          metadata.json
```

**`metadata.json` example (v1.0):**
```json
{
  "documentId": "MOSS-DEMO-SPEC-001__v1.0",
  "documentTitle": "MOSS Demo — Repository Gateway Specification v1",
  "documentCode": "MOSS-DEMO-SPEC-001",
  "version": "v1.0",
  "status": "approved",
  "documentType": "specification",
  "sourcePlatform": "chatgpt",
  "fileType": "md",
  "projectId": "physical-risk-moss",
  "sectionKey": "technical-specifications",
  "sectionDisplayName": "Technical Specifications",
  "storagePath": "storage/repository/physical-risk/moss/technical-specifications/specification/MOSS-DEMO-SPEC-001/v1.0/",
  "routingReason": "documentType fallback",
  "repositoryProvider": "local"
}
```

---

### MOSS-DEMO-DEC-001 — Decision Record

```
storage/repository/physical-risk/moss/
  decisions/
    decision-record/
      MOSS-DEMO-DEC-001/
        v1.0/
          document.md
          metadata.json
```

---

### MOSS-DEMO-DRAFT-001 — Draft (NOT stored)

```
(no files written)
```

Draft documents pass validation but are **never written** to the repository. Only the audit log records the skipped event.

---

## Governance Records

All governance files are written to their own sections within the project's repository root.

### Master Document Index

```
storage/repository/physical-risk/moss/
  master-document-index/
    master-document-index.json    ← Machine-readable, all approved document entries
    master-document-index.md      ← Human-readable Markdown table
```

**`master-document-index.json` structure:**
```json
{
  "projectId": "physical-risk-moss",
  "projectName": "MOSS Lean Revenue MVP",
  "totalDocuments": 3,
  "lastUpdatedAt": "...",
  "entries": [
    {
      "documentId": "MOSS-DEMO-DEC-001__v1.0",
      "documentCode": "MOSS-DEMO-DEC-001",
      "documentTitle": "MOSS Demo — Local Repository Storage Decision",
      "documentType": "decision-record",
      "version": "v1.0",
      "sectionKey": "decisions",
      "storagePath": "storage/repository/physical-risk/moss/decisions/decision-record/MOSS-DEMO-DEC-001/v1.0/"
    },
    {
      "documentId": "MOSS-DEMO-SPEC-001__v1.0",
      ...
    },
    {
      "documentId": "MOSS-DEMO-SPEC-001__v2.0",
      ...
    }
  ]
}
```

---

### Version Register

```
storage/repository/physical-risk/moss/
  version-register/
    version-register.json    ← Machine-readable, grouped by documentCode
    version-register.md      ← Human-readable Markdown table
```

**Key fields to verify:**

| documentCode | versions | latestVersion | totalVersions |
|---|---|---|---|
| `MOSS-DEMO-DEC-001` | `[v1.0]` | `v1.0` | 1 |
| `MOSS-DEMO-SPEC-001` | `[v1.0, v2.0]` | `v2.0` | 2 |

---

### Document Relationships

```
storage/repository/physical-risk/moss/
  document-relationships/
    document-relationships.json    ← Machine-readable relationships register
    document-relationships.md      ← Human-readable Markdown table
```

**Expected relationship:**

| sourceDocumentCode | targetDocumentCode | relationshipType |
|---|---|---|
| `MOSS-DEMO-SPEC-001` | `MOSS-DEMO-DEC-001` | `implements` |

---

### Audit Log

```
storage/repository/physical-risk/moss/
  audit-log/
    audit-log.json    ← Machine-readable, all events appended and sorted by timestamp
    audit-log.md      ← Human-readable Markdown table
```

**Expected event sequence per approved submission:**

```
document_received  → success
metadata_validated → success
route_resolved     → success
document_stored    → success
master_index_updated     → success
version_register_updated → success
relationships_updated    → success   (only when relationships provided)
submission_completed     → success
```

**Draft document events:**

```
document_received             → success
metadata_validated            → success
draft_or_review_skipped_storage → skipped
submission_completed          → success
```

---

## Complete Directory Tree (after full smoke test)

```
storage/repository/physical-risk/moss/
│
├── audit-log/
│   ├── audit-log.json
│   └── audit-log.md
│
├── decisions/
│   └── decision-record/
│       └── MOSS-DEMO-DEC-001/
│           └── v1.0/
│               ├── document.md
│               └── metadata.json
│
├── document-relationships/
│   ├── document-relationships.json
│   └── document-relationships.md
│
├── master-document-index/
│   ├── master-document-index.json
│   └── master-document-index.md
│
├── technical-specifications/
│   └── specification/
│       └── MOSS-DEMO-SPEC-001/
│           ├── v1.0/
│           │   ├── document.md
│           │   └── metadata.json
│           └── v2.0/
│               ├── document.md
│               └── metadata.json
│
└── version-register/
    ├── version-register.json
    └── version-register.md
```
