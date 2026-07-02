# RFP-001 Gap Analysis — Repository Gateway v1 vs RFP-001 v1.1

**Document:** rfp-001-gap-analysis.md
**RFP Reference:** RFP-001 Multi-Project Repository Import Gateway v1.1
**Status:** Documentation only — no code changes

---

## Gap Analysis Table

| # | RFP-001 Requirement | Current Status | Gap | Priority | Recommended Action |
|---|---------------------|---------------|-----|----------|--------------------|
| 1 | Accept approved documents from multiple sources (ChatGPT, Claude, Gemini, Word, local folders, website publishing, future) | Partially met — `sourcePlatform` enum accepts `chatgpt`, `claude`, `gemini`, `manual`, `other` | `Word` and `website publishing` not in enum; no routing differentiation per source | Medium | Extend `sourcePlatform` enum; introduce configurable source routing rules per project |
| 2 | Validate mandatory metadata | Met — full field validation with error messages | None | — | No change needed |
| 3 | Determine destination project from Project Registry | Not met — no Project Registry exists; project is free-text `projectName` field | Project routing is absent | **High** | Create `ProjectRegistry` model and lookup service |
| 4 | Route document automatically to correct project repository | Not met — single implicit storage root, no routing logic | Multi-project routing absent | **High** | Introduce `RoutingEngine` that resolves `projectId → storagePath/notionConfig` |
| 5 | Configurable directory structure per project (no code change) | Not met — directory structure is hardcoded in `generateStoragePath()` | Fixed taxonomy hard-wired to MOSS/Physical-Risk fields | **High** | Replace `generateStoragePath()` with template-driven `DirectoryTemplateService` |
| 6 | Default 19-section directory template | Not met — current folder hierarchy reflects module/submodule/chapter taxonomy, not standard sections | Standard section library absent | **High** | Create `DefaultDirectoryTemplate` constant with 19 sections; store in Project Registry |
| 7 | Administrators rename/add/remove/reorder sections without code change | Not met — section structure is in application code | No admin config surface for sections | **High** | Add section overrides to Project Registry; admin UI for section management |
| 8 | Existing documents retain relationships on section reconfiguration | Not met — documents reference `storagePath` which encodes section | Restructuring path would break existing links | **High** | Decouple logical section reference (`sectionKey`) from physical storage path |
| 9 | Update Master Document Index on every submission | Not met — listing uses file-system scan, no managed index | No Master Document Index | **High** | Create `MasterDocumentIndex` model; update on every `create` |
| 10 | Update Version Register on every submission | Not met — version is implicit in folder path | No Version Register | **High** | Create `VersionRegister` model with version chain per document code |
| 11 | Create or update document relationships automatically | Not met — no relationship model | No relationship tracking | Medium | Create `DocumentRelationship` model; populate on create (supersession, parent-child) |
| 12 | Maintain complete audit log | Not met — only NestJS logger (stdout), no persistent record | No audit persistence | Medium | Create `AuditLog` model; append immutable records on every gateway action |
| 13 | Support configurable file types per project | Not met — only Markdown/text content accepted; no file type config | No file type validation per project | Medium | Add `allowedFileTypes` to Project Registry; validate on ingest |
| 14 | Configurable routing rules per project | Not met — no routing rules | No rule engine | Medium | Add `routingRules` to Project Registry; implement `RoutingRuleService` |
| 15 | Route document to Notion workspace/database | Not met — output is local file storage only | No Notion integration | Low (Phase 9) | Introduce `RepositoryProviderAdapter` interface; implement `LocalFileAdapter` and `NotionAdapter` |
| 16 | Update Notion indexes and relationships | Not met | Blocked by gap #15 | Low (Phase 9) | Implement as part of `NotionAdapter` |
| 17 | Support Microsoft Word as a source | Not met — no Word file parsing | No Word ingestion pipeline | Low | Add Word → Markdown conversion step; out of scope for MVP |
| 18 | Support website publishing workflow as a source | Not met | No webhook/publishing integration | Low | Deferred to post-MVP |
| 19 | Admin interface for Project Registry | Not met — no project management UI | Admin Web UI has no project management | Medium | Add project list, create, edit screens to Admin Web |
| 20 | Admin interface for section configuration | Not met | No section management UI | Medium | Add section editor to Admin Web project management screens |

---

## Priority Summary

| Priority | Count | Requirements |
|----------|-------|-------------|
| **High** | 9 | Project Registry, routing engine, directory template, section configurability, section-path decoupling, Master Document Index, Version Register, section admin UI |
| **Medium** | 7 | Source routing rules, file type config, routing rule engine, document relationships, audit log, project admin UI, section management UI |
| **Low** | 4 | Notion integration, Notion indexes/relationships, Word ingestion, website publishing |

---

## What Is Already Met (No Action Required)

| Requirement | Status |
|-------------|--------|
| Accept approved documents | ✅ Approval gate enforced via `status: approved` check |
| Validate mandatory metadata | ✅ Full validator with typed errors |
| Generate stable documentId | ✅ `documentCode__version` format |
| Local file persistence (document.md + metadata.json) | ✅ RepositoryStorageService |
| List/search/retrieve documents | ✅ Filter, list, findById endpoints |
| API health check | ✅ `/repository-gateway/health` |
| Admin Web UI form, list, detail | ✅ Demo-ready |
| Test suite | ✅ 78 tests passing |

---

## Notes

- All gaps are **additive** — nothing in v1 needs to be removed or rewritten, only extended.
- The highest-risk gap is the **hardcoded storage path** (`generateStoragePath()`). This single function determines the folder structure and must be replaced with a template-driven approach before multi-project routing can work.
- The **Project Registry** is the central dependency. Phases 2–8 all rely on it being in place.
- **Notion integration** (Phase 9) is deliberately last — it should slot into a clean adapter interface without touching the routing engine.
