# MOSS Repository Gateway v2 — RFP-001 Routing-Aware

The first custom module of the MOSS Lean Revenue MVP. Now upgraded to RFP-001 routing-aware submission.

## Purpose

The Repository Gateway allows approved-only project documents to be captured, classified, versioned, and routed to the correct section of the correct project repository. It acts as the controlled entry point for all MOSS knowledge assets.

Users create or receive document content from external sources (ChatGPT, Claude, Gemini, or manual drafting), review and approve the content outside the system, then submit the approved document through the Repository Gateway where it is validated, routed via the Project Registry and Routing Engine, and stored in the RFP-001 standard path.

## Core Workflow (v2 — RFP-001 Routing-Aware)

1. User creates or receives document content from ChatGPT, Claude, Gemini, or manual drafting
2. User reviews the content outside the system
3. User pastes or uploads the approved document into Repository Gateway
4. User completes all required metadata fields (`projectId` and `fileType` are optional — default to `physical-risk-moss` and `md`)
5. User marks the document as **approved**
6. System resolves project from Project Registry
7. System validates `sourcePlatform` and `fileType` against project's allowed lists
8. System resolves the destination section via routing rules or documentType fallback map
9. System builds RFP-001 storage path: `[repositoryRoot]/[sectionKey]/[documentType]/[documentCode]/[version]/`
10. System stores the approved document and writes routing metadata into `metadata.json`
11. **System updates the Master Document Index** — `master-document-index.json` and `master-document-index.md` under `[repositoryRoot]/master-document-index/`
12. **System updates the Version Register** — `version-register.json` and `version-register.md` under `[repositoryRoot]/version-register/`
13. **System processes any supplied document relationships** — `document-relationships.json` and `document-relationships.md` under `[repositoryRoot]/document-relationships/` (relationships are optional)
14. **System records audit events** — every step of the pipeline is logged to `audit-log.json` and `audit-log.md` under `[repositoryRoot]/audit-log/`
15. System preserves version history — no existing approved version is ever overwritten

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

## Implementation Status (v2 — RFP-001)

| Feature | Status |
|---------|--------|
| Validation rules (all metadata fields) | ✅ Complete |
| Allowed status values (draft, review, approved, archived) | ✅ Complete |
| Allowed sourcePlatform values (per Project Registry) | ✅ Complete |
| Version format enforcement (`vMAJOR.MINOR`) | ✅ Complete |
| Approved-only official storage | ✅ Complete |
| `document.md` creation on approval | ✅ Complete |
| `metadata.json` creation on approval (incl. routing fields) | ✅ Complete |
| `documentId` generation (`documentCode__version`) | ✅ Complete |
| Duplicate version conflict (HTTP 409) | ✅ Complete |
| `documentContent` required for approved documents | ✅ Complete |
| Project Registry (`ProjectRegistryService`) | ✅ Complete |
| Routing Engine (`RepositoryRoutingService`) | ✅ Complete |
| RFP-001 routing-aware storage path | ✅ Complete |
| Master Document Index JSON + Markdown | ✅ Complete |
| Version Register JSON + Markdown | ✅ Complete |
| Document Relationships JSON + Markdown (optional) | ✅ Complete |
| Audit Log JSON + Markdown (all pipeline events) | ✅ Complete |
| Source, File-Type and Routing Rule Governance validation | ✅ Complete |
| `GET /governance/registry-validation` endpoint | ✅ Complete |
| `GET /governance/projects` endpoint | ✅ Complete |
| `GET /governance/projects/:projectId` endpoint | ✅ Complete |
| `GET /governance/projects/:projectId/master-document-index` endpoint | ✅ Complete |
| `GET /governance/projects/:projectId/version-register` endpoint | ✅ Complete |
| `GET /governance/projects/:projectId/document-relationships` endpoint | ✅ Complete |
| `GET /governance/projects/:projectId/audit-log` endpoint | ✅ Complete |
| End-to-End Demo Pack + Smoke Test Guide | ✅ Complete |
| List stored approved documents | ✅ Complete |
| Filter documents (10 filter fields) | ✅ Complete |
| Retrieve document by `documentId` | ✅ Complete |
| Retrieve document with `includeContent=true` | ✅ Complete |
| Storage root via `REPOSITORY_STORAGE_ROOT` env | ✅ Complete |
| Project Registry Admin UI | ⏳ Planned |
| Notion integration | ⏳ Planned |
| PostgreSQL persistence | ⏳ Deferred |
| Authentication / authorisation | ⏳ Deferred |
| WordPress integration | ⏳ Deferred |
| Zoho CRM integration | ⏳ Deferred |

## Documentation Index

- [api-usage.md](./api-usage.md) — endpoint reference, payloads, error codes, storage output
- [manual-test-examples.md](./manual-test-examples.md) — curl and Postman test examples
- [folder-structure-rules.md](./folder-structure-rules.md) — repository folder path conventions
- [metadata-rules.md](./metadata-rules.md) — required metadata fields and definitions
- [versioning-rules.md](./versioning-rules.md) — version numbering and immutability rules
- [approval-workflow.md](./approval-workflow.md) — status states and approval process
- [**demo-pack/README.md**](./demo-pack/README.md) — end-to-end demo pack and smoke test guide
