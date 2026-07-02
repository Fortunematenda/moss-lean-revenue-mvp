# Default Directory Template — RFP-001 Standard Sections

**Document:** default-directory-template.md
**Template ID:** `default-v1`
**Status:** Design specification — no code changes yet

---

## Purpose

This document defines the standard 19-section directory template required by RFP-001. Every project uses this template by default. Administrators can override individual sections per project (rename, reorder, disable, change accepted types) without modifying application code.

---

## Design Rules

1. **`sectionKey` is immutable once any document is stored.** It is used in storage paths, relationships, version registers, and audit logs. Renaming `displayName` is safe — changing `sectionKey` is not.
2. **`order` controls display sequence only.** Changing `order` does not affect storage paths.
3. **`enabled: false` blocks new submissions** to that section. Existing documents are unaffected.
4. **`acceptedDocumentTypes`** is a hint to the routing engine. An empty array means the section accepts any document type.
5. **Project-specific overrides** are stored in `ProjectConfig.sections`. If a `sectionKey` appears in both the default template and the project override, the project override wins entirely for that section.

---

## Standard Sections (19)

| # | sectionKey | displayName | order | enabled | Accepted Document Types |
|---|-----------|-------------|-------|---------|------------------------|
| 1 | `product-architecture` | Product Architecture | 1 | true | specification, diagram, blueprint, decision-record |
| 2 | `enterprise-architecture` | Enterprise Architecture | 2 | true | specification, diagram, blueprint, decision-record |
| 3 | `functional-specifications` | Functional Specifications | 3 | true | specification, requirement, user-story |
| 4 | `technical-specifications` | Technical Specifications | 4 | true | specification, technical-design, schema |
| 5 | `api-specifications` | API Specifications | 5 | true | api-spec, openapi, postman-collection |
| 6 | `data-models` | Data Models | 6 | true | data-model, schema, erd, glossary |
| 7 | `business-rules` | Business Rules | 7 | true | business-rule, policy, decision-table |
| 8 | `governance-standards` | Governance Standards | 8 | true | standard, policy, framework, guideline |
| 9 | `operating-procedures` | Operating Procedures | 9 | true | procedure, sop, runbook, checklist |
| 10 | `developer-packs` | Developer Packs | 10 | true | guide, readme, onboarding, tutorial |
| 11 | `research-library` | Research Library | 11 | true | research, report, analysis, reference |
| 12 | `marketing-assets` | Marketing Assets | 12 | true | marketing, brochure, presentation, proposal |
| 13 | `articles` | Articles | 13 | true | article, blog-post, white-paper, case-study |
| 14 | `templates` | Templates | 14 | true | template, boilerplate, starter |
| 15 | `decisions` | Decisions | 15 | true | decision-record, adr, rfc |
| 16 | `meeting-records` | Meeting Records | 16 | true | meeting-minutes, action-log, brief |
| 17 | `release-notes` | Release Notes | 17 | true | release-notes, changelog, patch-notes |
| 18 | `version-register` | Version Register | 18 | true | version-register, version-history |
| 19 | `master-document-index` | Master Document Index | 19 | true | index, catalogue, manifest |

---

## Full JSON Definition

```json
{
  "templateId": "default-v1",
  "templateName": "RFP-001 Standard Repository Template",
  "createdAt": "2026-07-02T00:00:00.000Z",
  "sections": [
    {
      "sectionKey": "product-architecture",
      "displayName": "Product Architecture",
      "order": 1,
      "enabled": true,
      "acceptedDocumentTypes": ["specification", "diagram", "blueprint", "decision-record"]
    },
    {
      "sectionKey": "enterprise-architecture",
      "displayName": "Enterprise Architecture",
      "order": 2,
      "enabled": true,
      "acceptedDocumentTypes": ["specification", "diagram", "blueprint", "decision-record"]
    },
    {
      "sectionKey": "functional-specifications",
      "displayName": "Functional Specifications",
      "order": 3,
      "enabled": true,
      "acceptedDocumentTypes": ["specification", "requirement", "user-story"]
    },
    {
      "sectionKey": "technical-specifications",
      "displayName": "Technical Specifications",
      "order": 4,
      "enabled": true,
      "acceptedDocumentTypes": ["specification", "technical-design", "schema"]
    },
    {
      "sectionKey": "api-specifications",
      "displayName": "API Specifications",
      "order": 5,
      "enabled": true,
      "acceptedDocumentTypes": ["api-spec", "openapi", "postman-collection"]
    },
    {
      "sectionKey": "data-models",
      "displayName": "Data Models",
      "order": 6,
      "enabled": true,
      "acceptedDocumentTypes": ["data-model", "schema", "erd", "glossary"]
    },
    {
      "sectionKey": "business-rules",
      "displayName": "Business Rules",
      "order": 7,
      "enabled": true,
      "acceptedDocumentTypes": ["business-rule", "policy", "decision-table"]
    },
    {
      "sectionKey": "governance-standards",
      "displayName": "Governance Standards",
      "order": 8,
      "enabled": true,
      "acceptedDocumentTypes": ["standard", "policy", "framework", "guideline"]
    },
    {
      "sectionKey": "operating-procedures",
      "displayName": "Operating Procedures",
      "order": 9,
      "enabled": true,
      "acceptedDocumentTypes": ["procedure", "sop", "runbook", "checklist"]
    },
    {
      "sectionKey": "developer-packs",
      "displayName": "Developer Packs",
      "order": 10,
      "enabled": true,
      "acceptedDocumentTypes": ["guide", "readme", "onboarding", "tutorial"]
    },
    {
      "sectionKey": "research-library",
      "displayName": "Research Library",
      "order": 11,
      "enabled": true,
      "acceptedDocumentTypes": ["research", "report", "analysis", "reference"]
    },
    {
      "sectionKey": "marketing-assets",
      "displayName": "Marketing Assets",
      "order": 12,
      "enabled": true,
      "acceptedDocumentTypes": ["marketing", "brochure", "presentation", "proposal"]
    },
    {
      "sectionKey": "articles",
      "displayName": "Articles",
      "order": 13,
      "enabled": true,
      "acceptedDocumentTypes": ["article", "blog-post", "white-paper", "case-study"]
    },
    {
      "sectionKey": "templates",
      "displayName": "Templates",
      "order": 14,
      "enabled": true,
      "acceptedDocumentTypes": ["template", "boilerplate", "starter"]
    },
    {
      "sectionKey": "decisions",
      "displayName": "Decisions",
      "order": 15,
      "enabled": true,
      "acceptedDocumentTypes": ["decision-record", "adr", "rfc"]
    },
    {
      "sectionKey": "meeting-records",
      "displayName": "Meeting Records",
      "order": 16,
      "enabled": true,
      "acceptedDocumentTypes": ["meeting-minutes", "action-log", "brief"]
    },
    {
      "sectionKey": "release-notes",
      "displayName": "Release Notes",
      "order": 17,
      "enabled": true,
      "acceptedDocumentTypes": ["release-notes", "changelog", "patch-notes"]
    },
    {
      "sectionKey": "version-register",
      "displayName": "Version Register",
      "order": 18,
      "enabled": true,
      "acceptedDocumentTypes": ["version-register", "version-history"]
    },
    {
      "sectionKey": "master-document-index",
      "displayName": "Master Document Index",
      "order": 19,
      "enabled": true,
      "acceptedDocumentTypes": ["index", "catalogue", "manifest"]
    }
  ]
}
```

---

## How Project Overrides Work

A project can override any section by including it in `ProjectConfig.sections`. Only the overridden sections need to be specified — the remaining sections inherit from the default template.

**Example:** A project wants to rename "Research Library" to "Knowledge Base" and restrict it to `research` and `knowledge-base` document types only:

```json
{
  "sections": [
    {
      "sectionKey": "research-library",
      "displayName": "Knowledge Base",
      "order": 11,
      "enabled": true,
      "acceptedDocumentTypes": ["research", "knowledge-base"]
    }
  ]
}
```

All other 18 sections remain at their defaults. No code change required.

---

## Storage Path Convention

For a document routed to `sectionKey: functional-specifications` in project `moss-physical-risk-001`:

```
storage/repository/
  moss-physical-risk-001/
    functional-specifications/
      [documentCode]/
        [version]/
          document.md
          metadata.json
```

The `sectionKey` — not `displayName` — appears in the path. This means renaming the section from "Functional Specifications" to "Feature Specifications" has zero impact on the file system or any existing document references.
