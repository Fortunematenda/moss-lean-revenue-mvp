# Approval Workflow

Defines the document status lifecycle and the steps required for a document to enter the official MOSS repository.

## Document Statuses

| Status | Description | Stored in Official Repository? |
|--------|-------------|-------------------------------|
| `draft` | Document is being created or edited. Not reviewed. | No |
| `review` | Document has been submitted for review. Awaiting approval decision. | No |
| `approved` | Document has been reviewed and formally approved. | **Yes** |
| `archived` | Document has been superseded or retired. No longer active. | No (read-only reference) |

**Only `approved` documents may enter the official repository path.**

## Workflow Steps

### Step 1 — Create or Receive Content

The user creates or receives document content using one of:
- ChatGPT
- Claude
- Gemini
- Manual drafting

The document exists outside the system at this point.

### Step 2 — Review Content Externally

The user reads, checks, and refines the document content **outside** the Repository Gateway. The system is not involved in this step.

This step may include peer review, sense-checking against existing MOSS standards, or client validation.

### Step 3 — Paste or Upload into Repository Gateway

The user opens the Repository Gateway interface and either:
- Pastes the document content directly
- Uploads the document file

The document is initially created with status `draft`.

### Step 4 — Complete Metadata Fields

The user fills in all required metadata fields as defined in [metadata-rules.md](./metadata-rules.md).

The system validates that all required fields are populated. Incomplete metadata blocks progression.

### Step 5 — Submit for Review (optional in v1)

The user sets the document status to `review` to signal it is ready for a final check.

In v1 this is a manual step — no automated review routing is implemented.

### Step 6 — Mark as Approved

The user (or an authorised approver) sets the document status to `approved` and enters:
- `approvedBy` — name of the approver
- `dateApproved` — date of approval

The system validates all metadata is complete before allowing approval.

### Step 7 — System Stores in Official Repository

Upon approval the system:
1. Generates the full repository folder path from metadata
2. Creates the versioned folder (e.g., `v1.0/`)
3. Writes the document file to that folder
4. Writes `metadata.json` to the same folder
5. Locks the folder as immutable (no future writes to this version path)

### Step 8 — Audit Event Recorded

The system records an audit event containing:
- Document code
- Version stored
- Approver name
- Date and time of storage
- Storage path

### Step 9 — Archived (when superseded)

When a newer approved version replaces a prior version, the prior version's status is updated to `archived` in its `metadata.json`. The folder and files are retained for historical reference.

## Status Transition Rules

```
draft → review → approved → archived
draft → approved  (review step may be skipped in v1)
approved → archived  (when superseded by a new version)
```

- A document may **not** go from `archived` back to `approved`.
- An `approved` document may **not** be edited — a new version must be created instead.
- `draft` and `review` documents may be edited freely.
