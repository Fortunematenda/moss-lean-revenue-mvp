# Notion Routing Design

**Document:** notion-routing-design.md
**Status:** Design specification — no code changes yet. Notion integration is Phase 9.

---

## Purpose

This document explains how the Repository Gateway will route approved documents to Notion in Phase 9, why the adapter pattern is the correct approach, and what will be needed when the time comes to implement it.

No Notion API calls, no API keys, and no `@notionhq/client` dependency are introduced until Phase 9 begins.

---

## The Problem with Hardcoding Notion

If the gateway called the Notion API directly from `RepositoryGatewayService` or `RepositoryStorageService`, the following problems would arise:

1. **Notion becomes a required dependency for local development.** Every developer would need a Notion workspace and API key to run the app.
2. **Testing requires Notion.** Unit tests would need real Notion API calls or complex mocking.
3. **Migration becomes expensive.** If the client later moves from Notion to SharePoint or a database, every Notion call in the service layer must be found and rewritten.
4. **The gateway loses its single responsibility.** It would be a submission validator, a router, AND a Notion API client simultaneously.

The adapter pattern solves all four problems.

---

## RepositoryProviderAdapter Interface

```typescript
interface RepositoryProviderAdapter {
  getName(): string;
  write(dto: CreateRepositoryDocumentDto, decision: RoutingDecision): Promise<WriteResult>;
  read(documentId: string): Promise<DocumentMetadata | null>;
  list(filters?: DocumentFilterDto): Promise<DocumentMetadata[]>;
  updateIndex(entry: MasterDocumentIndexEntry): Promise<void>;
  updateVersionRegister(entry: VersionRegisterEntry): Promise<void>;
  createRelationship(relationship: DocumentRelationship): Promise<void>;
}
```

The routing engine calls `adapter.write(dto, decision)`. It does not know or care whether the adapter writes to disk, Notion, SharePoint, or S3.

---

## LocalFileAdapter (Phase 9 — wraps existing service)

The existing `RepositoryStorageService` becomes the `LocalFileAdapter`. It implements `RepositoryProviderAdapter` by delegating to the current `writeApprovedDocument()`, `listDocuments()`, and `findDocumentById()` methods.

```typescript
class LocalFileAdapter implements RepositoryProviderAdapter {
  constructor(private readonly storageService: RepositoryStorageService) {}

  getName() { return 'local-file'; }

  async write(dto, decision) {
    return this.storageService.writeApprovedDocument(dto, decision.storagePath);
  }

  async list(filters) {
    return this.storageService.listDocuments(filters);
  }

  async read(documentId) {
    return this.storageService.findDocumentById(documentId);
  }

  async updateIndex(entry) {
    // writes to master-index.json
  }

  async updateVersionRegister(entry) {
    // writes to version-register.json
  }

  async createRelationship(relationship) {
    // writes to relationships.json
  }
}
```

**This is the only adapter used in Phases 1–8.** All existing behaviour is preserved exactly.

---

## NotionAdapter (Phase 9 — stub first, real API later)

The `NotionAdapter` will be introduced in Phase 9 as a stub that:
- Implements `RepositoryProviderAdapter`
- Reads `NOTION_API_KEY` and `NOTION_DATABASE_ID` from environment variables
- If env vars are absent, operates in **dry-run mode**: logs what it would do, returns mock results
- If env vars are present, makes real Notion API calls

```typescript
class NotionAdapter implements RepositoryProviderAdapter {
  private readonly client: NotionClient | null;

  constructor() {
    const apiKey = process.env.NOTION_API_KEY ?? null;
    this.client = apiKey ? new NotionClient({ auth: apiKey }) : null;
  }

  getName() { return 'notion'; }

  async write(dto, decision) {
    if (!this.client) {
      console.log('[NotionAdapter DRY RUN] write:', dto.documentCode);
      return { documentId: dto.documentCode + '__' + dto.version, storagePath: 'notion://dry-run' };
    }
    // real Notion API calls here in Phase 9
  }

  // ... remaining methods
}
```

---

## Notion API Operations Required (Phase 9)

When `NotionAdapter` is fully implemented, it will need to:

| Operation | Notion API Action |
|-----------|------------------|
| Write document | Create a new page in the project's Notion database |
| Set metadata | Set page properties (title, code, version, status, source, tags, etc.) |
| Set content | Write document content as Notion blocks |
| Update Master Index | Append a row to the Master Index Notion database |
| Update Version Register | Append a row to the Version Register Notion database |
| Create relationship | Set a relation property linking the new page to parent/superseded pages |
| Read document | Retrieve a Notion page by ID |
| List documents | Query the Notion database with filters |

---

## Notion Configuration Required (Phase 9)

The following values must be provided per project in `ProjectConfig.notionConfig`:

| Config Key | Description | Where to Get It |
|-----------|-------------|----------------|
| `workspaceId` | Notion workspace identifier | Notion workspace settings |
| `databaseId` | Notion database ID for document records | Database URL: `notion.so/[workspaceId]/[databaseId]` |
| `masterIndexPageId` | Page ID of the Master Document Index in Notion | Page URL |
| `versionRegisterPageId` | Page ID of the Version Register in Notion | Page URL |
| `apiKeyEnvVar` | Name of the env var holding the API key (e.g. `NOTION_API_KEY_MOSS`) | `.env` file — **never commit the key** |

The `apiKeyEnvVar` pattern (storing the env var *name*, not the key value) means different projects can use different API keys, and the key is never stored in the project registry JSON.

---

## Why the Adapter Pattern Prevents Lock-In

```
Without adapter:
  RepositoryGatewayService
    → calls NotionClient directly
    → test requires Notion
    → migration requires rewriting service

With adapter:
  RepositoryGatewayService
    → calls RepositoryProviderAdapter.write()
    → routing engine resolves: which adapter?
        → LocalFileAdapter  (dev/demo)
        → NotionAdapter     (production)
        → SharePointAdapter (future)
    → test mocks the adapter interface
    → migration = swap adapter only
```

---

## Adapter Resolution

The routing engine resolves the adapter from the project config:

```typescript
function resolveAdapter(projectConfig: ProjectConfig): RepositoryProviderAdapter {
  switch (projectConfig.repositoryProvider) {
    case 'local-file': return this.localFileAdapter;
    case 'notion':     return this.notionAdapter;
    default:
      throw new Error(`Unknown repository provider: ${projectConfig.repositoryProvider}`);
  }
}
```

Adding a new provider (e.g. `sharepoint`) requires:
1. Create `SharePointAdapter implements RepositoryProviderAdapter`
2. Add `case 'sharepoint': return this.sharePointAdapter;`
3. No other changes

---

## Phase 9 Prerequisites

Before Phase 9 can begin:

- [ ] Phase 1–8 complete (Project Registry, Directory Template, Routing Engine, Index, Register, Relationships, Audit, Rules)
- [ ] `RepositoryProviderAdapter` interface defined and in use
- [ ] `LocalFileAdapter` in production use
- [ ] Notion workspace created and project database configured
- [ ] Notion Integration created at `https://www.notion.so/my-integrations`
- [ ] `NOTION_API_KEY` added to `.env` (not committed)
- [ ] `NotionConfig` populated in project registry for target project

---

## Reminder: No Notion Work Until Phase 9

Until Phase 9 is formally started:
- Do **not** install `@notionhq/client`
- Do **not** create `NotionAdapter.ts`
- Do **not** add `NOTION_API_KEY` to `.env`
- Do **not** configure any Notion workspace

The `notion-routing-design.md` document (this file) is sufficient to guide implementation when the time comes.
