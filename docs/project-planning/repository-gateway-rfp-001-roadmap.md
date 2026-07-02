# Repository Gateway — RFP-001 Upgrade Roadmap

**Document:** repository-gateway-rfp-001-roadmap.md
**Audience:** Executive / Stakeholder
**Status:** Planning — no code changes yet

---

## Where We Are Today

Repository Gateway v1 is **demo-ready** and deployed on the `feature/repository-gateway-v1` branch. It successfully demonstrates:

- Submitting approved documents with validated metadata
- Stable document IDs that can be referenced by other systems
- Local file storage of `document.md` and `metadata.json`
- A working Admin Web UI for document management
- A full test suite (78 passing)

This is a working prototype. It proves the submission pipeline and metadata model. However, it stores all documents into a single implicit project structure designed around one client (MOSS / Physical Risk Consultancy).

---

## Where We Need to Be (RFP-001 v1.1)

RFP-001 defines a **Multi-Project Repository Import Gateway** — a middleware platform that:

- Manages documents across **multiple client projects** simultaneously
- Routes each document to the **correct project repository section automatically**
- Allows administrators to **configure project structures without writing code**
- Maintains a **Master Document Index**, **Version Register**, **document relationships**, and a **complete audit log**
- Integrates with **Notion** as the production document repository
- Accepts documents from **multiple sources** (AI tools, Word, local folders, website publishing)

---

## The Upgrade Path

The upgrade from v1 to RFP-001 compliance is **incremental and additive**. Nothing in v1 is thrown away. The submission pipeline, validation engine, API contract, and Admin Web UI are all preserved and built upon.

### Phase 1 — Project Registry *(Foundation)*

Introduce the Project Registry — a configuration store that defines each client project, its storage location, and its settings. This is the central dependency for every subsequent phase.

**Business outcome:** The gateway knows which project each document belongs to. Multiple projects can be supported simultaneously.

---

### Phase 2 — Standard Directory Template *(Configurable Sections)*

Define the 19-section standard directory template (Product Architecture, Functional Specifications, etc.). Each project uses this by default; administrators can customise per project.

**Business outcome:** Documents are filed in a consistent, standard structure. Administrators can rename sections, change their order, or disable unused sections without developer involvement.

---

### Phase 3 — Routing Engine *(Automatic Routing)*

Build the routing engine that, on every document submission, automatically determines the correct project, section, and storage path. No manual routing decisions required.

**Business outcome:** Submitting a document routes it correctly every time. No human decision needed on where the file goes.

---

### Phase 4 — Master Document Index *(Discoverability)*

Maintain an explicit index of every approved document across all projects. Replaces the current file-system scan with a managed, queryable index.

**Business outcome:** Every document across all projects is discoverable in one place. Searching the repository is fast and reliable.

---

### Phase 5 — Version Register *(History)*

Track the full version history of every document code. Know which version superseded which, and retrieve the complete history of any document.

**Business outcome:** Clear version chains for every document. Auditors and clients can trace the evolution of any specification or policy.

---

### Phase 6 — Document Relationships *(Traceability)*

Automatically create and maintain links between documents — supersession links, parent-child links, and cross-references.

**Business outcome:** Documents are traceable. Knowing which specification gave rise to which technical design, or which policy version replaced another, is automatic.

---

### Phase 7 — Audit Log *(Compliance)*

Record every gateway action as an immutable audit log entry: submission received, validation result, routing decision, document written, index updated.

**Business outcome:** Full compliance audit trail. Every action is timestamped and attributable. Suitable for regulatory or client audit requirements.

---

### Phase 8 — Configurable Sources and Routing Rules *(Extensibility)*

Move source platform and file type validation out of hardcoded lists into per-project configuration. Add support for Microsoft Word and future sources.

**Business outcome:** Adding a new document source (e.g. SharePoint, a website publishing workflow) requires a configuration change, not a code change. Each project can accept different sources and file types.

---

### Phase 9 — Notion Adapter *(Production Routing)*

Connect the gateway to Notion. Documents submitted through the gateway will appear in the correct Notion project workspace, with indexes and version registers updated automatically.

**Business outcome:** The MOSS repository in Notion is kept in sync automatically. No manual copying or filing. The gateway becomes a true middleware layer between document creation tools and the official repository.

---

### Phase 10 — Admin UI Upgrades *(Self-Service Administration)*

Extend the Admin Web UI with project management screens, section editors, Master Document Index browser, and audit log viewer.

**Business outcome:** Administrators can manage the entire gateway — creating projects, configuring sections, viewing all documents, and reviewing audit trails — without developer involvement.

---

## Timeline Estimate (Reference Only)

| Phase | Effort | Notes |
|-------|--------|-------|
| Phase 1 — Project Registry | 1 session | Foundation — must be first |
| Phase 2 — Directory Template | 1 session | Depends on Phase 1 |
| Phase 3 — Routing Engine | 1 session | Depends on Phases 1–2 |
| Phase 4 — Master Index | 1 session | Depends on Phase 3 |
| Phase 5 — Version Register | 1 session | Depends on Phase 3 |
| Phase 6 — Relationships | 1 session | Depends on Phase 5 |
| Phase 7 — Audit Log | 1 session | Depends on Phase 3 |
| Phase 8 — Source Rules | 1 session | Depends on Phase 3 |
| Phase 9 — Notion Adapter | 2 sessions | Depends on Phases 1–8 |
| Phase 10 — Admin UI | 2 sessions | Depends on Phases 1–9 |
| **Total** | **~12 sessions** | |

---

## What Stays the Same

The current Repository Gateway v1 demo remains fully intact throughout this upgrade. The API contract (`POST /repository-gateway/documents`, `GET /documents`, `GET /documents/:id`) does not change. All existing submitted documents remain accessible. All 78 tests continue to pass.

---

## Current Branch

The RFP-001 alignment work is being developed on branch:

```
feature/repository-gateway-rfp-001-alignment
```

This branch is based on `feature/repository-gateway-v1` and contains only documentation at this stage. No application code has been changed.

---

## Recommended First Coding Step

**Start Phase 1 on a new branch: `feature/repository-gateway-v2-project-registry`**

Create:
- `apps/api/src/modules/repository-gateway/models/project-registry.model.ts`
- `apps/api/src/modules/repository-gateway/services/project-registry.service.ts`
- `apps/api/src/modules/repository-gateway/services/project-registry.service.spec.ts`
- `storage/project-registry.json` (with default MOSS project entry)

The default MOSS project entry must produce storage paths **identical** to current v1 to guarantee zero disruption to existing documents.
