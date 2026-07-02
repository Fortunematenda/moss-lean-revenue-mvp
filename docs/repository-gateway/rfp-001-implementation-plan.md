# RFP-001 Implementation Plan — Repository Gateway v1 → v2

**Document:** rfp-001-implementation-plan.md
**RFP Reference:** RFP-001 Multi-Project Repository Import Gateway v1.1
**Status:** Phases 1–10 complete. RFP-001 local foundation is demo-ready.

---

## Guiding Principles

1. **Additive only** — nothing in Repository Gateway v1 is removed. The API contract, validation, and Admin Web UI are preserved.
2. **Project Registry first** — every subsequent phase depends on it. It is the single source of truth for routing.
3. **Adapter pattern** — the local file writer becomes `LocalFileAdapter`. Notion slots in later as `NotionAdapter` without changing the routing engine.
4. **Data before UI** — build models and services before building admin UI screens.
5. **Test at every phase** — each phase has its own unit tests. Existing 78 tests must remain green throughout.

---

## Phase 1 — Project Registry Models and Configuration ✅ Complete

### Purpose
Define the `ProjectRegistry` as a TypeScript model and local JSON storage. This is the master configuration that all subsequent routing logic reads from.

### Files Likely Affected

```
apps/api/src/modules/repository-gateway/
  models/
    project-registry.model.ts          ← new
  services/
    project-registry.service.ts        ← new
    project-registry.service.spec.ts   ← new
  data/
    project-registry.json              ← new (initial project definitions)
```

### What to Build
- `ProjectConfig` interface (see `project-registry-design.md` for full schema)
- `ProjectRegistryService` with `findByProjectId()`, `findAll()`, `findByClientName()`
- Load project registry from `PROJECT_REGISTRY_PATH` env var or default `storage/project-registry.json`
- Default project entry for existing MOSS / Physical Risk Consultancy project to preserve backward compatibility

### Acceptance Criteria
- [ ] `ProjectConfig` model defined and exported
- [ ] `ProjectRegistryService` can load and query `project-registry.json`
- [ ] Default MOSS project entry produces the same storage root as current v1
- [ ] Unit tests: findByProjectId, findAll, missing project throws, default project loads
- [ ] `npm run build` passes
- [ ] `npm test` passes — existing 78 tests unaffected

### Risks
- If existing documents reference `projectName` as a free-text field, resolving them against a registry by `projectId` requires a migration step. Mitigation: add `projectId` as optional field; fall back to `projectName` lookup for v1 documents.

---

## Phase 2 — Default Directory Template and Configurable Sections

### Purpose
Replace the hardcoded `generateStoragePath()` with a template-driven `DirectoryTemplateService`. The 19 standard sections from RFP-001 become the default template, configurable per project.

### Files Likely Affected

```
apps/api/src/modules/repository-gateway/
  models/
    directory-template.model.ts        ← new
  services/
    directory-template.service.ts      ← new
    directory-template.service.spec.ts ← new
  data/
    default-directory-template.json    ← new
  validators/
    repository-document.validator.ts   ← modify generateStoragePath to use template
```

### What to Build
- `DirectorySection` interface: `sectionKey`, `displayName`, `order`, `enabled`, `acceptedDocumentTypes`
- `DirectoryTemplate` interface: `templateId`, `templateName`, `sections[]`, `createdAt`
- `DirectoryTemplateService.resolveSection(projectConfig, documentType)` — returns the matching section for a submitted document
- `DirectoryTemplateService.buildStoragePath(projectConfig, section, dto)` — builds deterministic storage path from template
- Default template loaded from `default-directory-template.json` (19 sections from RFP-001)

### Acceptance Criteria
- [ ] `DirectorySection` and `DirectoryTemplate` models defined
- [ ] `DirectoryTemplateService.resolveSection()` maps incoming `documentType` to correct section
- [ ] `DirectoryTemplateService.buildStoragePath()` produces valid path
- [ ] Existing MOSS project resolves to an identical path as current `generateStoragePath()` (backward compatibility)
- [ ] Unit tests: resolve each of the 19 sections, invalid documentType returns error, per-project override takes precedence
- [ ] `npm run build` and `npm test` pass

### Risks
- The current `documentType` field is a free-text string. Matching it to a `sectionKey` requires a defined mapping. Mitigation: add `documentType → sectionKey` mapping table to each project's `routingRules`.

---

## Phase 2 — Default Directory Template and Routing Engine ✅ Complete

`RepositoryRoutingService` implemented. 19-section `DEFAULT_DIRECTORY_SECTIONS` created. Routing rules and documentType fallback map in place.

---

## Phase 3 — Routing-Aware Document Submission ✅ Complete

`RepositoryGatewayService.create()` now calls `RepositoryRoutingService.resolveRoute()` for approved documents. `projectId` and `fileType` are optional DTO fields (default to `physical-risk-moss` and `md`). Routing metadata written into `metadata.json`. Admin Web UI remains backward compatible.

---

## Phase 4 — Master Document Index ✅ Complete

`MasterDocumentIndexService` implemented. Every approved document automatically updates `master-document-index.json` and `master-document-index.md` under `[repositoryRoot]/master-document-index/`. Entries sorted by `documentCode` then `version`. Duplicates updated, not duplicated. API response includes `indexUpdated: true` and `masterDocumentIndexPath`.

---

## Phase 5 — Version Register ✅ Complete

`VersionRegisterService` implemented. Every approved document automatically updates `version-register.json` and `version-register.md` under `[repositoryRoot]/version-register/`. Documents grouped by `documentCode`. Versions sorted semantically (`v1.0`, `v1.1`, `v2.0`). API response includes `versionRegisterUpdated: true` and `versionRegisterPath`.

---

## Phase 6 — Document Relationships ✅ Complete

`DocumentRelationshipsService` implemented. Approved documents may optionally supply relationships. Supported relationship types: `references`, `depends_on`, `supersedes`, `related_to`, `implements`, `governs`, `supports`, `derives_from`, `records_decision_for`, `documents_change_for`. Target metadata enriched from Master Document Index. API response includes `relationshipsUpdated`, `documentRelationshipsPath`, `relationshipCount`.

---

## Phase 7 — Audit Log ✅ Complete

`AuditLogService` implemented. Every approved submission records the full pipeline as individual audit events: `document_received` → `metadata_validated` → `route_resolved` → `document_stored` → `master_index_updated` → `version_register_updated` → `relationships_updated` → `submission_completed`. Draft/review submissions record `draft_or_review_skipped_storage` and `submission_completed`. Failures record `validation_failed`, `routing_failed`, `duplicate_conflict`, `storage_failed`, `master_index_failed`, `version_register_failed`, or `relationships_failed` before rethrowing the original error. Events are appended (never overwritten) and sorted by timestamp. Files written: `audit-log.json` and `audit-log.md` under `[repositoryRoot]/audit-log/`. API response includes `auditLogged: true` and `auditLogPath`. Notion not connected.

---

## Phase 8 — Source, File-Type and Routing Rule Governance ✅ Complete

`ProjectRegistryValidationService` implemented. Validates the entire Project Registry configuration on demand. Covers 36 validation rule codes across 5 categories: project-level fields, directory sections, allowed sources, allowed file types, and routing rules. Issues classified as `error` or `warning`. Required system sections (`master-document-index`, `version-register`) enforced. Routing rule cross-references verified against sections, allowedSources, and allowedFileTypes. New endpoint `GET /api/repository-gateway/governance/registry-validation` returns full `ProjectRegistryValidationResult`. App startup not blocked. Live submission pipeline unchanged. Notion not connected.

---

## Phase 9 — Repository Governance Read APIs ✅ Complete

6 governance read endpoints added to `RepositoryGatewayController`. All governance services (`ProjectRegistryService`, `MasterDocumentIndexService`, `VersionRegisterService`, `DocumentRelationshipsService`, `AuditLogService`) injected into the controller and exposed as read-only endpoints. Document Relationships supports `sourceDocumentCode`, `targetDocumentCode`, and `relationshipType` query filters. Audit Log supports `eventType`, `eventStatus`, and `documentCode` query filters. Filtering is performed in-memory after loading the file. Unknown project returns HTTP 404 with `PROJECT_NOT_FOUND` error code. No auth, no Admin UI, no database. 30 new controller tests added. Existing 412 tests unaffected.

---

## Phase 10 — End-to-End Demo Pack and Smoke Test Guide ✅ Complete

Documentation-only phase. No new runtime code added. Created: `demo-pack/README.md`, `demo-script-for-wayne.md`, `smoke-test-guide.md`, `expected-files-on-disk.md`, `governance-read-api-checklist.md`, `demo-reset-notes.md`, `rfp-001-final-checkpoint.md`. Five sample JSON payloads created using unique demo document codes (`MOSS-DEMO-SPEC-001`, `MOSS-DEMO-DEC-001`, `MOSS-DEMO-DRAFT-001`). Smoke test guide uses PowerShell `Invoke-RestMethod`. All 442 existing tests continue to pass. Build clean.

---

## Phase 11 — Routing Engine Deep Integration (Planned)

### Purpose
Further deepen the routing engine with support for: which project it belongs to, which section within that project, which repository provider, and what the final storage path should be.

### Files Likely Affected

```
apps/api/src/modules/repository-gateway/
  services/
    routing-engine.service.ts          ← new
    routing-engine.service.spec.ts     ← new
  repository-gateway.service.ts        ← modify create() to use RoutingEngine
```

### What to Build
- `RoutingDecision` interface: `projectId`, `sectionKey`, `storagePath`, `providerType`, `providerConfig`
- `RoutingEngineService.route(dto)` — resolves project, section, provider, path
- `RoutingEngineService` depends on `ProjectRegistryService` and `DirectoryTemplateService`
- `RepositoryGatewayService.create()` calls `RoutingEngineService.route()` instead of `generateStoragePath()`

### Acceptance Criteria
- [ ] `RoutingEngineService.route()` returns correct `RoutingDecision` for known projects
- [ ] Unknown `projectId` throws `BadRequestException` with clear message
- [ ] Routing decision for MOSS project produces identical output to current v1
- [ ] Unit tests: route known project, route unknown project, route with section override, routing logs to audit (stub)
- [ ] `npm run build` and `npm test` pass

### Risks
- Changing `RepositoryGatewayService.create()` may break existing integration tests if the routing decision changes the path. Mitigation: add default project fallback and test path equality before merging.

---

## Phase 4 — Master Document Index

### Purpose
Maintain an explicit, queryable Master Document Index that is updated on every approved document submission. Replaces file-system-scan-based listing for production use.

### Files Likely Affected

```
apps/api/src/modules/repository-gateway/
  models/
    master-document-index.model.ts     ← new
  services/
    master-index.service.ts            ← new
    master-index.service.spec.ts       ← new
  data/
    master-index.json                  ← new (storage, initially empty)
  repository-gateway.service.ts        ← modify create() to update index
```

### What to Build
- `MasterDocumentIndexEntry` interface: `documentId`, `projectId`, `sectionKey`, `documentTitle`, `documentCode`, `version`, `status`, `storagePath`, `createdAt`, `updatedAt`
- `MasterIndexService.append(entry)` — appends to index JSON
- `MasterIndexService.list(filters)` — replaces file-system scan for listing
- `MasterIndexService.findById(documentId)` — O(1) lookup replacing full walk
- Index stored at `MASTER_INDEX_PATH` env var or default `storage/master-index.json`

### Acceptance Criteria
- [ ] Index updated on every `create()` call for an approved document
- [ ] `findAll()` reads from index, not file system
- [ ] `findById()` reads from index
- [ ] Existing documents can be re-indexed by scanning file system (migration helper)
- [ ] Unit tests: append, list, findById, filter, re-index
- [ ] `npm run build` and `npm test` pass

### Risks
- Existing documents stored in v1 format are not in the new index. Mitigation: provide a `reindex` script or endpoint that scans `storage/repository` and rebuilds the index.

---

## Phase 5 — Version Register

### Purpose
Maintain a Version Register that tracks the version history of each document code, enabling version chain queries (what supersedes what).

### Files Likely Affected

```
apps/api/src/modules/repository-gateway/
  models/
    version-register.model.ts          ← new
  services/
    version-register.service.ts        ← new
    version-register.service.spec.ts   ← new
  data/
    version-register.json              ← new (storage, initially empty)
  repository-gateway.service.ts        ← modify create() to update register
```

### What to Build
- `VersionRegisterEntry` interface: `documentCode`, `versions[]` (each with `version`, `documentId`, `status`, `createdAt`, `supersededBy`)
- `VersionRegisterService.record(documentCode, version, documentId)` — appends new version
- `VersionRegisterService.getChain(documentCode)` — returns full version history
- `VersionRegisterService.markSuperseded(documentCode, oldVersion, newDocumentId)` — links versions

### Acceptance Criteria
- [ ] Version recorded on every approved submission
- [ ] Version chain retrievable by `documentCode`
- [ ] Supersession link created when new version of same `documentCode` submitted
- [ ] Unit tests: record, getChain, markSuperseded, duplicate version rejected
- [ ] `npm run build` and `npm test` pass

### Risks
- Determining supersession requires knowing whether an older version of the same `documentCode` exists. This lookup must be efficient. Mitigation: index version register by `documentCode`.

---

## Phase 6 — Document Relationships

### Purpose
Create and maintain relationships between documents (supersession, parent-child, cross-reference) automatically on submission.

### Files Likely Affected

```
apps/api/src/modules/repository-gateway/
  models/
    document-relationship.model.ts     ← new
  services/
    relationship.service.ts            ← new
    relationship.service.spec.ts       ← new
  data/
    relationships.json                 ← new (storage)
  repository-gateway.service.ts        ← modify create() to create relationships
```

### What to Build
- `DocumentRelationship` interface: `relationshipId`, `fromDocumentId`, `toDocumentId`, `relationshipType` (`supersedes | parent | child | related`), `createdAt`
- `RelationshipService.createSupersessionRelationship(oldDocId, newDocId)` — called by Version Register
- `RelationshipService.findRelationships(documentId)` — returns all relationships for a document
- `RelationshipService.findRelated(documentId)` — returns linked document IDs

### Acceptance Criteria
- [ ] Supersession relationship created when new version submitted for existing `documentCode`
- [ ] Relationships queryable by `documentId`
- [ ] Relationship type is validated
- [ ] Unit tests: create supersession, find relationships, find related, invalid type rejected
- [ ] `npm run build` and `npm test` pass

---

## Phase 7 — Audit Log

### Purpose
Maintain an immutable, append-only audit log recording every gateway action: submission received, validation passed/failed, routing decision, index update, version recorded, relationship created.

### Files Likely Affected

```
apps/api/src/modules/repository-gateway/
  models/
    audit-log.model.ts                 ← new
  services/
    audit-log.service.ts               ← new
    audit-log.service.spec.ts          ← new
  data/
    audit-log.jsonl                    ← new (newline-delimited JSON, append-only)
  repository-gateway.service.ts        ← add audit calls throughout create()
```

### What to Build
- `AuditLogEntry` interface: `auditId`, `timestamp`, `action`, `documentId?`, `projectId?`, `actor?`, `details`, `outcome` (`success | failure`)
- `AuditLogService.append(entry)` — appends one JSONL line, never overwrites
- `AuditLogService.queryByDocumentId(documentId)` — reads and filters log
- Actions to log: `SUBMISSION_RECEIVED`, `VALIDATION_PASSED`, `VALIDATION_FAILED`, `ROUTING_RESOLVED`, `DOCUMENT_WRITTEN`, `INDEX_UPDATED`, `VERSION_RECORDED`, `RELATIONSHIP_CREATED`

### Acceptance Criteria
- [ ] Every approved submission produces at least 6 audit log entries
- [ ] Every validation failure produces at least 2 audit log entries
- [ ] Audit log is append-only (no update/delete methods)
- [ ] Audit entries queryable by `documentId` and `action`
- [ ] Unit tests: append, queryByDocumentId, confirm immutability, sequence of events for happy path
- [ ] `npm run build` and `npm test` pass

---

## Phase 8 — Configurable Sources, File Types, and Routing Rules

### Purpose
Move source platform and file type validation out of hardcoded enums and into per-project configuration stored in the Project Registry.

### Files Likely Affected

```
apps/api/src/modules/repository-gateway/
  models/
    routing-rules.model.ts             ← new
  services/
    routing-rule.service.ts            ← new
    routing-rule.service.spec.ts       ← new
  validators/
    repository-document.validator.ts   ← modify sourcePlatform validation
  models/
    repository-document.model.ts       ← extend SourcePlatform type
```

### What to Build
- `RoutingRule` interface: `ruleId`, `sourcePlatform`, `fileType`, `targetSectionKey`, `priority`
- `RoutingRuleService.evaluateRules(projectConfig, dto)` — applies rules in priority order
- Extend `SourcePlatform` with `word | sharepoint | website | webhook`
- Remove hardcoded enum restriction; validate against project's `allowedSources` list

### Acceptance Criteria
- [ ] `sourcePlatform` validated against project's `allowedSources` (not hardcoded enum)
- [ ] `fileType` validated against project's `allowedFileTypes`
- [ ] Routing rules applied in priority order
- [ ] Default rules match current v1 behaviour for MOSS project
- [ ] Unit tests: valid source, blocked source, file type validation, rule priority ordering
- [ ] `npm run build` and `npm test` pass

---

## Phase 9 — Notion Adapter Interface

### Purpose
Introduce the `RepositoryProviderAdapter` interface and implement a `LocalFileAdapter` (wrapping existing `RepositoryStorageService`) and a stub `NotionAdapter`. The routing engine calls the adapter, not the storage service directly.

### Files Likely Affected

```
apps/api/src/modules/repository-gateway/
  adapters/
    repository-provider.adapter.ts     ← new (interface)
    local-file.adapter.ts              ← new (wraps RepositoryStorageService)
    notion.adapter.ts                  ← new (stub — logs calls, no real Notion API yet)
    local-file.adapter.spec.ts         ← new
  services/
    routing-engine.service.ts          ← modify to call adapter, not storage service directly
```

### What to Build
- `RepositoryProviderAdapter` interface: `write(dto, routingDecision)`, `read(documentId)`, `list(filters)`, `getName()`
- `LocalFileAdapter` implements `RepositoryProviderAdapter` — delegates to `RepositoryStorageService`
- `NotionAdapter` implements `RepositoryProviderAdapter` — stub that logs method calls; real Notion API calls deferred
- `RoutingEngineService` resolves which adapter to use from `projectConfig.repositoryProvider`

### Acceptance Criteria
- [ ] `RepositoryProviderAdapter` interface defined
- [ ] `LocalFileAdapter` passes all existing storage tests
- [ ] `NotionAdapter` stub does not throw; logs calls
- [ ] Routing engine resolves correct adapter per project
- [ ] Switching a project's `repositoryProvider` from `local-file` to `notion` routes to the Notion stub
- [ ] Unit tests: LocalFileAdapter write/read/list, NotionAdapter stub, routing engine adapter resolution
- [ ] `npm run build` and `npm test` pass

### Risks
- Real Notion API requires API keys and a workspace. The stub defers this entirely. Mitigation: `NotionAdapter` reads from `NOTION_API_KEY` and `NOTION_WORKSPACE_ID` env vars; if absent, operates in dry-run mode.

---

## Phase 10 — Admin UI Updates for Project Registry and Routing

### Purpose
Extend the Admin Web UI to allow administrators to manage projects, configure directory sections, and view the Master Document Index and audit log.

### Files Likely Affected

```
apps/admin-web/src/features/repository-gateway/
  ProjectList.tsx + .module.css        ← new
  ProjectForm.tsx + .module.css        ← new
  ProjectDetail.tsx + .module.css      ← new
  SectionEditor.tsx + .module.css      ← new
  MasterIndexView.tsx + .module.css    ← new
  AuditLogView.tsx + .module.css       ← new

apps/admin-web/src/app/
  projects/page.tsx                    ← new
  projects/[id]/page.tsx               ← new
  projects/[id]/sections/page.tsx      ← new
  master-index/page.tsx                ← new
  audit-log/page.tsx                   ← new
```

### API Endpoints Required (from Phase 1–8)

```
GET    /api/projects
POST   /api/projects
GET    /api/projects/:id
PUT    /api/projects/:id
GET    /api/master-index
GET    /api/audit-log?documentId=
GET    /api/version-register/:documentCode
```

### Acceptance Criteria
- [ ] Admin can list and create projects via UI
- [ ] Admin can view and edit section configuration for a project
- [ ] Master Document Index is browsable
- [ ] Audit log is viewable per document
- [ ] Existing document submission form unchanged
- [ ] `npm run build` passes

---

## Dependency Chain

```
Phase 1 (Project Registry)
  └─ Phase 2 (Directory Template)
       └─ Phase 3 (Routing Engine)
            ├─ Phase 4 (Master Index)
            ├─ Phase 5 (Version Register)
            │    └─ Phase 6 (Relationships)
            ├─ Phase 7 (Audit Log)
            ├─ Phase 8 (Source/File Rules)
            └─ Phase 9 (Notion Adapter)
                 └─ Phase 10 (Admin UI)
```

**Start with Phase 1. Every other phase depends on it.**
