# Project Registry Design

**Document:** project-registry-design.md
**Status:** Design specification — no code changes yet

---

## Purpose

The Project Registry is the central configuration store for the Repository Import Gateway. Every routing decision, section resolution, index update, and audit entry derives from a Project Registry lookup.

It starts as a local JSON file and can later be migrated to a PostgreSQL table or a Notion database without changing the routing engine, provided the `ProjectRegistryService` interface remains stable.

---

## Storage Strategy

| Phase | Storage Backend | Location |
|-------|----------------|----------|
| v1 (now) | Local JSON file | `storage/project-registry.json` |
| v2 | PostgreSQL table | `projects` table via TypeORM |
| v3 (optional) | Notion database | Notion Projects DB |

The `ProjectRegistryService` interface will abstract the storage backend. The routing engine calls `projectRegistryService.findByProjectId(id)` — it does not read JSON directly.

---

## ProjectConfig Schema

```json
{
  "projectId": "moss-physical-risk-001",
  "projectName": "MOSS Lean Revenue MVP",
  "clientName": "Physical Risk Consultancy",
  "repositoryProvider": "local-file",
  "repositoryRoot": "storage/repository/physical-risk/moss",
  "defaultDirectoryTemplateId": "default-v1",
  "sections": [
    {
      "sectionKey": "product-architecture",
      "displayName": "Product Architecture",
      "order": 1,
      "enabled": true,
      "acceptedDocumentTypes": ["specification", "diagram", "blueprint"]
    }
  ],
  "routingRules": [
    {
      "ruleId": "rule-001",
      "sourcePlatform": "chatgpt",
      "fileType": "markdown",
      "targetSectionKey": "functional-specifications",
      "priority": 10
    }
  ],
  "allowedSources": ["chatgpt", "claude", "gemini", "manual", "word", "other"],
  "allowedFileTypes": ["markdown", "pdf", "docx", "txt"],
  "notionConfig": null,
  "createdAt": "2026-07-02T00:00:00.000Z",
  "updatedAt": "2026-07-02T00:00:00.000Z"
}
```

---

## Field Reference

### Top-Level Fields

| Field | Type | Description |
|-------|------|-------------|
| `projectId` | `string` | Stable unique identifier. Used for all lookups. Never changes. |
| `projectName` | `string` | Human-readable project name. Can be renamed freely. |
| `clientName` | `string` | Client/organisation name. Informational only. |
| `repositoryProvider` | `'local-file' \| 'notion' \| 'sharepoint'` | Which adapter to use for storage. |
| `repositoryRoot` | `string` | Root path under the provider. For `local-file`: relative path from `REPOSITORY_STORAGE_ROOT`. For `notion`: parent page/database ID. |
| `defaultDirectoryTemplateId` | `string` | References a `DirectoryTemplate`. Default: `'default-v1'` (19 RFP sections). |
| `sections` | `DirectorySection[]` | Project-specific section overrides. If empty, uses the default template. |
| `routingRules` | `RoutingRule[]` | Rules that map source/file-type to section. Applied in `priority` order (lower = higher priority). |
| `allowedSources` | `string[]` | Source platforms accepted for this project. Submission rejected if source not in list. |
| `allowedFileTypes` | `string[]` | File/content types accepted. |
| `notionConfig` | `NotionConfig \| null` | Notion-specific settings. `null` until Phase 9. |
| `createdAt` | `string` | ISO 8601 timestamp. |
| `updatedAt` | `string` | ISO 8601 timestamp. Updated on any config change. |

---

### DirectorySection Fields

| Field | Type | Description |
|-------|------|-------------|
| `sectionKey` | `string` | Stable key. Used in storage paths and relationships. **Never changes once documents exist.** |
| `displayName` | `string` | Human-readable label. Can be renamed freely. |
| `order` | `number` | Display order in UI and index. Can be reordered. |
| `enabled` | `boolean` | `false` disables submission to this section. Existing documents are unaffected. |
| `acceptedDocumentTypes` | `string[]` | Which `documentType` values are routed here. |

> **Important:** `sectionKey` is the stable identifier. `displayName` can be changed without breaking any document paths or relationships. Paths are built from `sectionKey`, not `displayName`.

---

### RoutingRule Fields

| Field | Type | Description |
|-------|------|-------------|
| `ruleId` | `string` | Unique rule identifier. |
| `sourcePlatform` | `string` | Matches `dto.sourcePlatform`. `'*'` matches any. |
| `fileType` | `string` | Matches `dto.fileType`. `'*'` matches any. |
| `targetSectionKey` | `string` | Which section documents matching this rule route to. |
| `priority` | `number` | Lower number = evaluated first. First matching rule wins. |

---

### NotionConfig Fields (Phase 9)

| Field | Type | Description |
|-------|------|-------------|
| `workspaceId` | `string` | Notion workspace identifier. |
| `databaseId` | `string` | Notion database ID for document records. |
| `masterIndexPageId` | `string` | Notion page ID for the Master Document Index. |
| `versionRegisterPageId` | `string` | Notion page ID for the Version Register. |
| `apiKeyEnvVar` | `string` | Name of the env var holding the Notion API key (e.g. `NOTION_API_KEY_MOSS`). |

---

## ProjectRegistryService Interface

```typescript
interface ProjectRegistryService {
  findByProjectId(projectId: string): ProjectConfig;
  findAll(): ProjectConfig[];
  findByClientName(clientName: string): ProjectConfig[];
  create(config: ProjectConfig): void;
  update(projectId: string, updates: Partial<ProjectConfig>): void;
}
```

This interface must be implemented by both the `LocalJsonProjectRegistryService` (Phase 1) and any future database-backed implementation.

---

## Default Project Entry (Backward Compatibility)

To preserve backward compatibility with all existing v1 documents, the default project entry must produce a storage path identical to the current `generateStoragePath()` output:

```json
{
  "projectId": "moss-physical-risk-001",
  "projectName": "MOSS Lean Revenue MVP",
  "clientName": "Physical Risk Consultancy",
  "repositoryProvider": "local-file",
  "repositoryRoot": "storage/repository",
  "defaultDirectoryTemplateId": "default-v1",
  "sections": [],
  "routingRules": [
    {
      "ruleId": "legacy-passthrough",
      "sourcePlatform": "*",
      "fileType": "*",
      "targetSectionKey": "legacy",
      "priority": 999
    }
  ],
  "allowedSources": ["chatgpt", "claude", "gemini", "manual", "other"],
  "allowedFileTypes": ["markdown"],
  "notionConfig": null,
  "createdAt": "2026-07-02T00:00:00.000Z",
  "updatedAt": "2026-07-02T00:00:00.000Z"
}
```

> The `"legacy"` section key maps to a `storagePathBuilder` mode that delegates to the existing `generateStoragePath()` function. This ensures zero disruption to existing stored documents during the migration period.

---

## Migration Path from v1

1. Deploy Phase 1 with the default project entry above.
2. All existing `create()` calls resolve `projectId = 'moss-physical-risk-001'` (or via `projectName` fallback).
3. Path generation remains identical to v1.
4. In Phase 3, replace the `legacy` routing rule with proper section-based routing once the directory template is in place.
5. In Phase 4, rebuild the Master Document Index from the existing file system to capture all v1 documents.
