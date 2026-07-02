# MOSS Repository Gateway v1

The first custom module of the MOSS Lean Revenue MVP. Planned build start: Phase 1.

## Purpose

The Repository Gateway allows approved-only project documents to be captured, classified, versioned, and stored into a predefined repository folder structure. It acts as the controlled entry point for all MOSS knowledge assets.

Users create or receive document content from external sources (ChatGPT, Claude, Gemini, or manual drafting), review and approve the content outside the system, then submit the approved document through the Repository Gateway where it is classified, versioned, and stored in the correct folder path.

## Core Workflow (v1)

1. User creates or receives document content from ChatGPT, Claude, Gemini, or manual drafting
2. User reviews the content outside the system
3. User pastes or uploads the approved document into Repository Gateway
4. User completes all required metadata fields
5. User marks the document as **approved**
6. System generates the correct repository folder path based on metadata
7. System stores the approved document in the correct repository folder
8. System preserves version history — no existing approved version is ever overwritten
9. System records an audit event

## Approved-Only Rule

Only documents with status `approved` may be stored in the official repository path (`storage/repository/`).

Draft documents must remain outside the official repository or in a designated draft/staging area and may not occupy an official versioned path.

## MVP Boundaries

### Included in v1

- Paste or upload an approved document
- Metadata capture (full set of required fields)
- Approval status management
- Folder path generation based on metadata
- Version preservation
- Basic search and retrieval
- Audit event logging (planned)

### Excluded from v1

- Direct API extraction from ChatGPT, Claude, or Gemini
- Browser extensions or clipboard integrations
- Full document collaboration workflows
- Advanced permissions and role-based access at document level
- AI-assisted rewriting or content suggestions
- Full enterprise document management features

## Future Integration Position

Repository Gateway v1 is designed as the foundation for:

- **MOSS Executive Diagnostic Engine** — will pull classified documents for diagnostic processing
- **MOSS Report Generator** — will reference versioned approved documents for report content
- **WordPress lead capture** — approved service documents will feed public-facing collateral
- **Zoho CRM** — document access events may be linked to opportunity records
- **Future full MOSS platform** — Repository Gateway becomes the core knowledge layer

## Implementation Status (v1)

| Feature | Status |
|---------|--------|
| Validation rules (all 20 metadata fields) | ✅ Complete |
| Allowed status values (draft, review, approved, archived) | ✅ Complete |
| Allowed sourcePlatform values | ✅ Complete |
| Version format enforcement (`vMAJOR.MINOR`) | ✅ Complete |
| Approved-only official storage | ✅ Complete |
| `document.md` creation on approval | ✅ Complete |
| `metadata.json` creation on approval | ✅ Complete |
| `documentId` generation (`documentCode__version`) | ✅ Complete |
| Duplicate version conflict (HTTP 409) | ✅ Complete |
| `documentContent` required for approved documents | ✅ Complete |
| List stored approved documents | ✅ Complete |
| Filter documents (10 filter fields) | ✅ Complete |
| Retrieve document by `documentId` | ✅ Complete |
| Retrieve document with `includeContent=true` | ✅ Complete |
| Storage root via `REPOSITORY_STORAGE_ROOT` env | ✅ Complete |
| PostgreSQL persistence | ⏳ Deferred |
| Authentication / authorisation | ⏳ Deferred |
| Frontend UI (Admin Web) | ⏳ Deferred |
| WordPress integration | ⏳ Deferred |
| Zoho CRM integration | ⏳ Deferred |
| Direct AI platform extraction | ⏳ Deferred |
| Audit event persistence | ⏳ Deferred |

## Documentation Index

- [api-usage.md](./api-usage.md) — endpoint reference, payloads, error codes, storage output
- [manual-test-examples.md](./manual-test-examples.md) — curl and Postman test examples
- [folder-structure-rules.md](./folder-structure-rules.md) — repository folder path conventions
- [metadata-rules.md](./metadata-rules.md) — required metadata fields and definitions
- [versioning-rules.md](./versioning-rules.md) — version numbering and immutability rules
- [approval-workflow.md](./approval-workflow.md) — status states and approval process
