# RFP-001 Alignment — Repository Gateway v1 vs Multi-Project Repository Import Gateway v1.1

**Document:** rfp-001-alignment.md
**RFP Reference:** RFP-001 Multi-Project Repository Import Gateway v1.1 — Approved for Vendor Issue
**Branch:** feature/repository-gateway-rfp-001-alignment
**Status:** Gap analysis — no code changes yet

---

## Purpose

This document describes the relationship between the current Repository Gateway v1 (demo-ready, local file storage) and the requirements set out in RFP-001 v1.1. It identifies where the current implementation is compatible, where it diverges, and what must change to become fully compliant.

---

## What Repository Gateway v1 Does Well

The current v1 implementation correctly establishes the core submission pipeline:

- Accepts document payloads with rich metadata
- Validates mandatory metadata fields before accepting documents
- Requires `status: approved` to write to the repository
- Generates stable, deterministic `documentId` values (`documentCode__version`)
- Writes `document.md` and `metadata.json` to a local folder hierarchy
- Supports listing, search, and retrieval by `documentId`
- Admin Web UI provides form submission, list view, detail modal
- Full test suite (78 tests passing)
- Demo-ready with documented demo guide

This foundation is sound and reusable. The submission flow, metadata structure, and validation engine are all compatible with RFP-001 requirements.

---

## Where Current v1 Diverges from RFP-001

### 1. Project-Specific Storage Structure

**Current v1:**
The storage path is hardcoded to a MOSS / Physical Risk Consultancy structure:
```
storage/repository/physical-risk/moss/modules/[MOSS-CAT]/[subModuleCode]/...
```
This path is generated from `moduleCode`, `subModuleCode`, `chapterCode`, `projectName`, and `clientName` fields that are tightly coupled to one client's taxonomy.

**RFP-001 Requirement:**
Every project uses the same standard directory structure by default. The directory for an individual project shall be configurable by an administrator **without software redevelopment**. Existing documents retain their relationships and version history.

**Gap:** Multi-project routing does not exist. All documents route to a single implicit project. No Project Registry.

---

### 2. No Project Registry

**Current v1:**
There is no concept of a "project" as a managed entity. `projectName` and `clientName` are free-text fields on the document.

**RFP-001 Requirement:**
The Project Registry stores the directory configuration for each project. Administrators can rename, add, remove, or reorder repository sections for a specific project without modifying application code.

**Gap:** No `ProjectRegistry` model, no `ProjectConfig`, no admin interface to manage projects.

---

### 3. No Configurable Directory Template

**Current v1:**
The folder hierarchy is derived by the `generateStoragePath()` function in the validator, which applies fixed logic based on specific DTO fields.

**RFP-001 Requirement:**
A default directory template defines 19 standard sections (Product Architecture, Enterprise Architecture, Functional Specifications, etc.). Each project can override this template. Sections have a defined order, can be enabled/disabled, and can accept specific document types.

**Gap:** No directory template model. No mechanism to configure or override sections per project.

---

### 4. No Master Document Index

**Current v1:**
Listing is achieved by scanning the file system for `metadata.json` files recursively. This is adequate for local demo but is not a managed index.

**RFP-001 Requirement:**
The gateway must maintain and update a Master Document Index on every approved document submission. The index should be queryable and reflect the current state of all documents across all projects.

**Gap:** No explicit Master Document Index. Currently relies on file-system scan.

---

### 5. No Version Register

**Current v1:**
Versions are implicit — the version number is part of the folder path and the `documentId`. No version history object is maintained.

**RFP-001 Requirement:**
The gateway must update a Version Register on every submission. The register tracks version history, supersession relationships, and version chains per document code.

**Gap:** No Version Register model or update logic.

---

### 6. No Document Relationships

**Current v1:**
Documents are standalone records. There is no mechanism to link documents to parent documents, related documents, or superseded versions.

**RFP-001 Requirement:**
The gateway must create or update document relationships automatically on submission, including supersession, parent-child, and cross-reference relationships.

**Gap:** No relationship model or relationship management logic.

---

### 7. No Audit Log

**Current v1:**
The `RepositoryStorageService` logs to the NestJS logger (`this.logger.log(...)`) but writes no persistent audit record.

**RFP-001 Requirement:**
The gateway must maintain a complete, immutable audit log recording every submission, validation result, routing decision, index update, and relationship creation.

**Gap:** No audit log model or persistence.

---

### 8. No Configurable Source/File Type Routing Rules

**Current v1:**
`sourcePlatform` is a validated enum (`chatgpt | claude | gemini | manual | other`). No routing rules exist per source or file type.

**RFP-001 Requirement:**
The gateway must support configurable file types and routing rules per project. Sources include ChatGPT, Claude, Gemini, Microsoft Word, local folders, website publishing workflows, and future sources.

**Gap:** Source list is a hardcoded enum. No routing rule engine. No file type configuration.

---

### 9. No Notion Routing

**Current v1:**
All output is written to local file storage only.

**RFP-001 Requirement:**
The destination is a Notion project repository. The gateway must route documents to the correct Notion workspace/database, update indexes in Notion, and create relationships in Notion.

**Gap:** No Notion integration. No adapter interface for pluggable repository providers.

---

## Design Principles for RFP-001 Alignment

### Keep What Works
The submission flow, metadata validation, DTO structure, and approval-gate logic from v1 are solid and should be retained. The API contract (`POST /repository-gateway/documents`, `GET /documents`, `GET /documents/:id`) can remain largely unchanged.

### Introduce a Project Registry
All routing logic should derive from a `ProjectRegistry`. Documents are routed based on `projectId` resolved from the incoming submission, not from hardcoded field combinations.

### Abstract the Repository Provider
Introduce a `RepositoryProviderAdapter` interface so the current local file writer, a future Notion adapter, and any other provider (SharePoint, Confluence, S3) can be swapped without changing gateway business logic.

### Configurable Directory Templates
A `DirectoryTemplate` record defines the 19 default sections. Each project can reference the default template or define project-specific overrides. Section configuration is stored data, not application code.

### Incremental Migration
The current local file adapter can serve as the "local development" provider while the Notion adapter is built in parallel. No breaking change to the API contract is required for this migration.

---

## Summary Statement

> Repository Gateway v1 provides a sound submission, validation, and local storage foundation. RFP-001 v1.1 requires it to become a **multi-project routing middleware** with a Project Registry, configurable directory templates, a managed Master Document Index, Version Register, document relationship tracking, audit logging, and a Notion-ready adapter interface. The path from v1 to RFP-001 compliance is a series of additive phases — no rebuild is required.
