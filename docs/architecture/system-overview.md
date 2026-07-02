# System Overview

High-level architecture overview of the MOSS Lean Revenue MVP system.

## Design Principles

- **Buy Before Build** — no custom component is built until the need is validated
- **Separation of concerns** — WordPress handles public-facing concerns; MOSS handles internal knowledge and operations
- **Repository-first** — all knowledge assets flow through the Repository Gateway before being used by other modules

## System Boundaries

### MOSS Custom System (this repository)

| Component | Description | Build Phase |
|-----------|-------------|-------------|
| **Repository Gateway v1** | Document capture, classification, versioning, and storage | Phase 1 |
| **MOSS API** | Backend REST API — serves all modules | Phase 1 |
| **MOSS Admin Web** | Admin interface for all MOSS modules | Phase 1 |
| **Executive Diagnostic Engine** | Physical risk diagnostics and scoring | Phase 2 |
| **Report Generator** | Automated report generation from repository content | Phase 3 |
| **CRM Integration** | Zoho CRM synchronisation | Phase 4 |
| **WordPress Integration** | Webhook bridge from WordPress to MOSS API | Phase 4 |

### External Systems (not in this repository)

| System | Role | Managed by |
|--------|------|------------|
| **WordPress** | Public website, SEO, forms, lead capture | Separate repository |
| **Zoho CRM** | Client and opportunity management | External SaaS |
| **ChatGPT / Claude / Gemini** | External AI content generation — input source only | External |

## Component Interaction (Phase 1)

```
[User] 
  └─► [Admin Web]
        └─► [MOSS API]
              └─► [Repository Gateway Module]
                    └─► [storage/repository/ file system]
```

## Component Interaction (Future Phases)

```
[WordPress Forms]
  └─► Webhook ──► [MOSS API: WordPress Integration Module]
                        └─► [MOSS API: CRM Integration Module]
                              └─► [Zoho CRM]

[MOSS Admin Web]
  └─► [MOSS API: Diagnostic Engine Module]
        └─► [Repository Gateway — reads approved documents]
              └─► [MOSS API: Report Generator Module]
                    └─► [storage/generated-reports/]
```

## Repository Storage Structure

The official document repository lives at:

```
storage/repository/physical-risk/moss/modules/
  [module-code]/[sub-module-code]/[chapter-code]/[document-type]/v[version]/
```

See [../repository-gateway/folder-structure-rules.md](../repository-gateway/folder-structure-rules.md) for the full specification.
