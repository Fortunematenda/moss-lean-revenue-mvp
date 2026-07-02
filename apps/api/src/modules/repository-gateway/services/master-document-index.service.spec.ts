import * as fs from 'fs';
import { MasterDocumentIndexService } from './master-document-index.service';
import { ProjectConfig } from '../models/project-registry.model';

jest.mock('fs');
const mockFs = fs as jest.Mocked<typeof fs>;

const MOCK_PROJECT: ProjectConfig = {
  projectId: 'physical-risk-moss',
  projectName: 'MOSS Lean Revenue MVP',
  clientName: 'Physical Risk Consultancy',
  repositoryProvider: 'local',
  repositoryRoot: 'storage/repository/physical-risk/moss',
  defaultDirectoryTemplateId: 'rfp-001-standard',
  sections: [],
  routingRules: [],
  allowedSources: ['chatgpt'],
  allowedFileTypes: ['md'],
  notionConfig: { workspaceId: '', rootPageId: '', databaseIds: {}, enabled: false },
  createdAt: '2026-07-02T00:00:00.000Z',
  updatedAt: '2026-07-02T00:00:00.000Z',
};

const MOCK_METADATA: Record<string, unknown> = {
  documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
  documentCode: 'MOSS-CAT-901-SPEC-001',
  documentTitle: 'Revenue Generation MVP Specification',
  documentType: 'specification',
  version: 'v1.0',
  status: 'approved',
  projectId: 'physical-risk-moss',
  fileType: 'md',
  sourcePlatform: 'chatgpt',
  sectionKey: 'technical-specifications',
  sectionDisplayName: 'Technical Specifications',
  storagePath:
    'storage/repository/physical-risk/moss/technical-specifications/specification/MOSS-CAT-901-SPEC-001/v1.0/',
  repositoryProvider: 'local',
  routingReason: "Resolved via documentType fallback map: 'specification' → 'technical-specifications'",
  tags: ['revenue', 'spec'],
  summary: 'MVP scope definition.',
  createdBy: 'John Smith',
  approvedBy: 'Jane Doe',
  dateCreated: '2026-07-02',
  dateApproved: '2026-07-02',
};

function makeService(): MasterDocumentIndexService {
  return new MasterDocumentIndexService();
}

// ── getIndexPath / getMarkdownIndexPath ───────────────────────────────────────

describe('MasterDocumentIndexService — path helpers', () => {
  it('getIndexPath returns logical JSON path under repositoryRoot', () => {
    const svc = makeService();
    const p = svc.getIndexPath(MOCK_PROJECT);
    expect(p).toBe(
      'storage/repository/physical-risk/moss/master-document-index/master-document-index.json',
    );
  });

  it('getMarkdownIndexPath returns logical MD path under repositoryRoot', () => {
    const svc = makeService();
    const p = svc.getMarkdownIndexPath(MOCK_PROJECT);
    expect(p).toBe(
      'storage/repository/physical-risk/moss/master-document-index/master-document-index.md',
    );
  });
});

// ── buildIndexEntry ───────────────────────────────────────────────────────────

describe('MasterDocumentIndexService — buildIndexEntry', () => {
  it('maps metadata fields into entry correctly', () => {
    const svc = makeService();
    const entry = svc.buildIndexEntry(MOCK_METADATA);
    expect(entry.documentId).toBe('MOSS-CAT-901-SPEC-001__v1.0');
    expect(entry.documentCode).toBe('MOSS-CAT-901-SPEC-001');
    expect(entry.documentTitle).toBe('Revenue Generation MVP Specification');
    expect(entry.sectionKey).toBe('technical-specifications');
    expect(entry.sectionDisplayName).toBe('Technical Specifications');
    expect(entry.storagePath).toContain('technical-specifications');
  });

  it('tags is an array', () => {
    const svc = makeService();
    const entry = svc.buildIndexEntry(MOCK_METADATA);
    expect(Array.isArray(entry.tags)).toBe(true);
    expect(entry.tags).toContain('revenue');
  });

  it('indexedAt is a valid ISO date string', () => {
    const svc = makeService();
    const entry = svc.buildIndexEntry(MOCK_METADATA);
    expect(() => new Date(entry.indexedAt)).not.toThrow();
    expect(entry.indexedAt.length).toBeGreaterThan(0);
  });

  it('null-safe for missing optional fields', () => {
    const svc = makeService();
    const entry = svc.buildIndexEntry({ documentId: 'X__v1.0', documentCode: 'X' });
    expect(entry.fileType).toBeNull();
    expect(entry.sectionKey).toBeNull();
    expect(entry.approvedBy).toBeNull();
  });
});

// ── renderMarkdownIndex ───────────────────────────────────────────────────────

describe('MasterDocumentIndexService — renderMarkdownIndex', () => {
  it('markdown contains document code', () => {
    const svc = makeService();
    const entry = svc.buildIndexEntry(MOCK_METADATA);
    const index = {
      projectId: MOCK_PROJECT.projectId,
      projectName: MOCK_PROJECT.projectName,
      clientName: MOCK_PROJECT.clientName,
      repositoryRoot: MOCK_PROJECT.repositoryRoot,
      lastUpdatedAt: '2026-07-02T00:00:00.000Z',
      totalDocuments: 1,
      entries: [entry],
    };
    const md = svc.renderMarkdownIndex(index);
    expect(md).toContain('MOSS-CAT-901-SPEC-001');
  });

  it('markdown contains document title', () => {
    const svc = makeService();
    const entry = svc.buildIndexEntry(MOCK_METADATA);
    const index = {
      projectId: MOCK_PROJECT.projectId,
      projectName: MOCK_PROJECT.projectName,
      clientName: MOCK_PROJECT.clientName,
      repositoryRoot: MOCK_PROJECT.repositoryRoot,
      lastUpdatedAt: '2026-07-02T00:00:00.000Z',
      totalDocuments: 1,
      entries: [entry],
    };
    const md = svc.renderMarkdownIndex(index);
    expect(md).toContain('Revenue Generation MVP Specification');
  });

  it('markdown contains version', () => {
    const svc = makeService();
    const entry = svc.buildIndexEntry(MOCK_METADATA);
    const index = {
      projectId: MOCK_PROJECT.projectId,
      projectName: MOCK_PROJECT.projectName,
      clientName: MOCK_PROJECT.clientName,
      repositoryRoot: MOCK_PROJECT.repositoryRoot,
      lastUpdatedAt: '2026-07-02T00:00:00.000Z',
      totalDocuments: 1,
      entries: [entry],
    };
    const md = svc.renderMarkdownIndex(index);
    expect(md).toContain('v1.0');
  });

  it('markdown contains section display name', () => {
    const svc = makeService();
    const entry = svc.buildIndexEntry(MOCK_METADATA);
    const index = {
      projectId: MOCK_PROJECT.projectId,
      projectName: MOCK_PROJECT.projectName,
      clientName: MOCK_PROJECT.clientName,
      repositoryRoot: MOCK_PROJECT.repositoryRoot,
      lastUpdatedAt: '2026-07-02T00:00:00.000Z',
      totalDocuments: 1,
      entries: [entry],
    };
    const md = svc.renderMarkdownIndex(index);
    expect(md).toContain('Technical Specifications');
  });

  it('markdown contains storage path', () => {
    const svc = makeService();
    const entry = svc.buildIndexEntry(MOCK_METADATA);
    const index = {
      projectId: MOCK_PROJECT.projectId,
      projectName: MOCK_PROJECT.projectName,
      clientName: MOCK_PROJECT.clientName,
      repositoryRoot: MOCK_PROJECT.repositoryRoot,
      lastUpdatedAt: '2026-07-02T00:00:00.000Z',
      totalDocuments: 1,
      entries: [entry],
    };
    const md = svc.renderMarkdownIndex(index);
    expect(md).toContain('technical-specifications');
  });
});

// ── getIndex ──────────────────────────────────────────────────────────────────

describe('MasterDocumentIndexService — getIndex', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns empty index when file does not exist', () => {
    mockFs.existsSync.mockReturnValue(false);
    const svc = makeService();
    const index = svc.getIndex(MOCK_PROJECT);
    expect(index.totalDocuments).toBe(0);
    expect(index.entries).toHaveLength(0);
    expect(index.projectId).toBe('physical-risk-moss');
  });

  it('returns parsed index when file exists', () => {
    const stored = {
      projectId: 'physical-risk-moss',
      projectName: 'MOSS Lean Revenue MVP',
      clientName: 'Physical Risk Consultancy',
      repositoryRoot: 'storage/repository/physical-risk/moss',
      lastUpdatedAt: '2026-07-02T00:00:00.000Z',
      totalDocuments: 1,
      entries: [{ documentId: 'MOSS-CAT-901-SPEC-001__v1.0' }],
    };
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(JSON.stringify(stored) as unknown as Buffer);
    const svc = makeService();
    const index = svc.getIndex(MOCK_PROJECT);
    expect(index.totalDocuments).toBe(1);
    expect(index.entries[0].documentId).toBe('MOSS-CAT-901-SPEC-001__v1.0');
  });

  it('returns empty index when file is corrupt JSON', () => {
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue('INVALID JSON' as unknown as Buffer);
    const svc = makeService();
    const index = svc.getIndex(MOCK_PROJECT);
    expect(index.totalDocuments).toBe(0);
    expect(index.entries).toHaveLength(0);
  });
});

// ── updateIndexForApprovedDocument ────────────────────────────────────────────

describe('MasterDocumentIndexService — updateIndexForApprovedDocument', () => {
  beforeEach(() => jest.clearAllMocks());

  const setupEmpty = () => {
    mockFs.existsSync.mockReturnValue(false);
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);
  };

  it('creates index folder if missing', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateIndexForApprovedDocument(MOCK_PROJECT, MOCK_METADATA);
    expect(mockFs.mkdirSync).toHaveBeenCalledWith(
      expect.stringContaining('master-document-index'),
      { recursive: true },
    );
  });

  it('writes master-document-index.json', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateIndexForApprovedDocument(MOCK_PROJECT, MOCK_METADATA);
    const jsonCall = mockFs.writeFileSync.mock.calls.find((c) =>
      String(c[0]).endsWith('master-document-index.json'),
    );
    expect(jsonCall).toBeDefined();
  });

  it('writes master-document-index.md', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateIndexForApprovedDocument(MOCK_PROJECT, MOCK_METADATA);
    const mdCall = mockFs.writeFileSync.mock.calls.find((c) =>
      String(c[0]).endsWith('master-document-index.md'),
    );
    expect(mdCall).toBeDefined();
  });

  it('adds new document entry to index', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateIndexForApprovedDocument(MOCK_PROJECT, MOCK_METADATA);
    const jsonCall = mockFs.writeFileSync.mock.calls.find((c) =>
      String(c[0]).endsWith('master-document-index.json'),
    );
    const written = JSON.parse(String(jsonCall![1]));
    expect(written.entries).toHaveLength(1);
    expect(written.entries[0].documentId).toBe('MOSS-CAT-901-SPEC-001__v1.0');
  });

  it('totalDocuments is 1 after adding one entry', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateIndexForApprovedDocument(MOCK_PROJECT, MOCK_METADATA);
    const jsonCall = mockFs.writeFileSync.mock.calls.find((c) =>
      String(c[0]).endsWith('master-document-index.json'),
    );
    const written = JSON.parse(String(jsonCall![1]));
    expect(written.totalDocuments).toBe(1);
  });

  it('lastUpdatedAt is updated on write', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateIndexForApprovedDocument(MOCK_PROJECT, MOCK_METADATA);
    const jsonCall = mockFs.writeFileSync.mock.calls.find((c) =>
      String(c[0]).endsWith('master-document-index.json'),
    );
    const written = JSON.parse(String(jsonCall![1]));
    expect(written.lastUpdatedAt).toBeDefined();
    expect(() => new Date(written.lastUpdatedAt)).not.toThrow();
  });

  it('updates existing entry rather than duplicating when same documentId', () => {
    const existing = {
      projectId: 'physical-risk-moss',
      projectName: 'MOSS Lean Revenue MVP',
      clientName: 'Physical Risk Consultancy',
      repositoryRoot: 'storage/repository/physical-risk/moss',
      lastUpdatedAt: '2026-07-01T00:00:00.000Z',
      totalDocuments: 1,
      entries: [
        {
          documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
          documentCode: 'MOSS-CAT-901-SPEC-001',
          documentTitle: 'Old Title',
          documentType: 'specification',
          version: 'v1.0',
          status: 'approved',
          projectId: 'physical-risk-moss',
          fileType: 'md',
          sourcePlatform: 'chatgpt',
          sectionKey: 'technical-specifications',
          sectionDisplayName: 'Technical Specifications',
          storagePath: 'storage/repository/.../v1.0/',
          repositoryProvider: 'local',
          routingReason: null,
          tags: [],
          summary: 'Old summary',
          createdBy: 'Alice',
          approvedBy: null,
          dateCreated: '2026-07-01',
          dateApproved: null,
          indexedAt: '2026-07-01T00:00:00.000Z',
        },
      ],
    };
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(JSON.stringify(existing) as unknown as Buffer);
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);

    const svc = makeService();
    svc.updateIndexForApprovedDocument(MOCK_PROJECT, MOCK_METADATA);

    const jsonCall = mockFs.writeFileSync.mock.calls.find((c) =>
      String(c[0]).endsWith('master-document-index.json'),
    );
    const written = JSON.parse(String(jsonCall![1]));
    expect(written.entries).toHaveLength(1);
    expect(written.totalDocuments).toBe(1);
    expect(written.entries[0].documentTitle).toBe('Revenue Generation MVP Specification');
  });

  it('does not duplicate documentId when same doc is indexed twice', () => {
    mockFs.existsSync.mockReturnValue(false);
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);

    const svc = makeService();
    svc.updateIndexForApprovedDocument(MOCK_PROJECT, MOCK_METADATA);

    const firstWriteJson = String(
      mockFs.writeFileSync.mock.calls.find((c) =>
        String(c[0]).endsWith('master-document-index.json'),
      )![1],
    );

    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(firstWriteJson as unknown as Buffer);
    jest.clearAllMocks();
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(firstWriteJson as unknown as Buffer);
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);

    svc.updateIndexForApprovedDocument(MOCK_PROJECT, MOCK_METADATA);

    const secondJsonCall = mockFs.writeFileSync.mock.calls.find((c) =>
      String(c[0]).endsWith('master-document-index.json'),
    );
    const written = JSON.parse(String(secondJsonCall![1]));
    expect(written.entries).toHaveLength(1);
    expect(written.totalDocuments).toBe(1);
  });

  it('entries are sorted by documentCode then version', () => {
    const existing = {
      projectId: 'physical-risk-moss',
      projectName: 'MOSS Lean Revenue MVP',
      clientName: 'Physical Risk Consultancy',
      repositoryRoot: 'storage/repository/physical-risk/moss',
      lastUpdatedAt: '2026-07-01T00:00:00.000Z',
      totalDocuments: 1,
      entries: [
        {
          documentId: 'MOSS-CAT-901-GUIDE-001__v1.0',
          documentCode: 'MOSS-CAT-901-GUIDE-001',
          documentTitle: 'Guide Doc',
          documentType: 'guide',
          version: 'v1.0',
          status: 'approved',
          projectId: 'physical-risk-moss',
          fileType: 'md',
          sourcePlatform: 'chatgpt',
          sectionKey: 'developer-packs',
          sectionDisplayName: 'Developer Packs',
          storagePath: 'storage/repository/.../v1.0/',
          repositoryProvider: 'local',
          routingReason: null,
          tags: [],
          summary: 'Guide summary',
          createdBy: 'Alice',
          approvedBy: null,
          dateCreated: '2026-07-01',
          dateApproved: null,
          indexedAt: '2026-07-01T00:00:00.000Z',
        },
      ],
    };
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(JSON.stringify(existing) as unknown as Buffer);
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);

    const svc = makeService();
    svc.updateIndexForApprovedDocument(MOCK_PROJECT, MOCK_METADATA);

    const jsonCall = mockFs.writeFileSync.mock.calls.find((c) =>
      String(c[0]).endsWith('master-document-index.json'),
    );
    const written = JSON.parse(String(jsonCall![1]));
    expect(written.entries).toHaveLength(2);
    expect(written.entries[0].documentCode).toBe('MOSS-CAT-901-GUIDE-001');
    expect(written.entries[1].documentCode).toBe('MOSS-CAT-901-SPEC-001');
  });

  it('returns logical indexPath in result', () => {
    setupEmpty();
    const svc = makeService();
    const result = svc.updateIndexForApprovedDocument(MOCK_PROJECT, MOCK_METADATA);
    expect(result.indexPath).toContain('master-document-index.json');
    expect(result.indexPath).toContain('physical-risk/moss');
  });

  it('returns logical markdownIndexPath in result', () => {
    setupEmpty();
    const svc = makeService();
    const result = svc.updateIndexForApprovedDocument(MOCK_PROJECT, MOCK_METADATA);
    expect(result.markdownIndexPath).toContain('master-document-index.md');
  });

  it('does not create folder if it already exists', () => {
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(
      JSON.stringify({
        projectId: 'physical-risk-moss',
        projectName: 'MOSS Lean Revenue MVP',
        clientName: 'Physical Risk Consultancy',
        repositoryRoot: 'storage/repository/physical-risk/moss',
        lastUpdatedAt: '2026-07-01T00:00:00.000Z',
        totalDocuments: 0,
        entries: [],
      }) as unknown as Buffer,
    );
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);

    const svc = makeService();
    svc.updateIndexForApprovedDocument(MOCK_PROJECT, MOCK_METADATA);
    expect(mockFs.mkdirSync).not.toHaveBeenCalled();
  });
});
