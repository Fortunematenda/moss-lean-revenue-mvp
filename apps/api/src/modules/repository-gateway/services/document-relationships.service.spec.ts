import * as fs from 'fs';
import { DocumentRelationshipsService } from './document-relationships.service';
import { ProjectConfig } from '../models/project-registry.model';
import { RelationshipInput } from '../models/document-relationships.model';
import { MasterDocumentIndex } from '../models/master-document-index.model';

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

const MOCK_SOURCE_METADATA: Record<string, unknown> = {
  documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
  documentCode: 'MOSS-CAT-901-SPEC-001',
  documentTitle: 'Revenue Generation MVP Specification',
  documentType: 'specification',
  version: 'v1.0',
  status: 'approved',
  projectId: 'physical-risk-moss',
  storagePath:
    'storage/repository/physical-risk/moss/technical-specifications/specification/MOSS-CAT-901-SPEC-001/v1.0/',
};

const MOCK_RELATIONSHIP_INPUT: RelationshipInput = {
  targetDocumentCode: 'MOSS-CAT-901-DEC-001',
  targetVersion: 'v1.0',
  relationshipType: 'references',
  relationshipLabel: 'References decision',
  relationshipReason: 'This spec references the architecture decision',
};

const MOCK_MASTER_INDEX: MasterDocumentIndex = {
  projectId: 'physical-risk-moss',
  projectName: 'MOSS Lean Revenue MVP',
  clientName: 'Physical Risk Consultancy',
  repositoryRoot: 'storage/repository/physical-risk/moss',
  lastUpdatedAt: '2026-07-02T00:00:00.000Z',
  totalDocuments: 1,
  entries: [
    {
      documentId: 'MOSS-CAT-901-DEC-001__v1.0',
      documentCode: 'MOSS-CAT-901-DEC-001',
      documentTitle: 'Architecture Decision Record',
      documentType: 'decision-record',
      version: 'v1.0',
      status: 'approved',
      projectId: 'physical-risk-moss',
      fileType: 'md',
      sourcePlatform: 'chatgpt',
      sectionKey: 'decision-records',
      sectionDisplayName: 'Decision Records',
      storagePath: 'storage/repository/physical-risk/moss/decision-records/decision-record/MOSS-CAT-901-DEC-001/v1.0/',
      repositoryProvider: 'local',
      routingReason: null,
      tags: [],
      summary: 'Architecture decision',
      createdBy: 'John Smith',
      approvedBy: 'Jane Doe',
      dateCreated: '2026-07-02',
      dateApproved: '2026-07-02',
      indexedAt: '2026-07-02T00:00:00.000Z',
    },
  ],
};

function makeService(): DocumentRelationshipsService {
  return new DocumentRelationshipsService();
}

// ── path helpers ──────────────────────────────────────────────────────────────

describe('DocumentRelationshipsService — path helpers', () => {
  it('getRelationshipsPath returns logical JSON path', () => {
    const svc = makeService();
    expect(svc.getRelationshipsPath(MOCK_PROJECT)).toBe(
      'storage/repository/physical-risk/moss/document-relationships/document-relationships.json',
    );
  });

  it('getMarkdownRelationshipsPath returns logical MD path', () => {
    const svc = makeService();
    expect(svc.getMarkdownRelationshipsPath(MOCK_PROJECT)).toBe(
      'storage/repository/physical-risk/moss/document-relationships/document-relationships.md',
    );
  });
});

// ── makeRelationshipId ────────────────────────────────────────────────────────

describe('DocumentRelationshipsService — makeRelationshipId', () => {
  it('is deterministic for same inputs', () => {
    const svc = makeService();
    const id1 = svc.makeRelationshipId('SRC__v1.0', 'TGT-001', 'v1.0', 'references');
    const id2 = svc.makeRelationshipId('SRC__v1.0', 'TGT-001', 'v1.0', 'references');
    expect(id1).toBe(id2);
  });

  it('differs when relationshipType differs', () => {
    const svc = makeService();
    const id1 = svc.makeRelationshipId('SRC__v1.0', 'TGT-001', 'v1.0', 'references');
    const id2 = svc.makeRelationshipId('SRC__v1.0', 'TGT-001', 'v1.0', 'depends_on');
    expect(id1).not.toBe(id2);
  });

  it('differs when targetVersion differs', () => {
    const svc = makeService();
    const id1 = svc.makeRelationshipId('SRC__v1.0', 'TGT-001', 'v1.0', 'references');
    const id2 = svc.makeRelationshipId('SRC__v1.0', 'TGT-001', 'v2.0', 'references');
    expect(id1).not.toBe(id2);
  });

  it('includes source, target, and type in id', () => {
    const svc = makeService();
    const id = svc.makeRelationshipId('SRC__v1.0', 'TGT-001', 'v1.0', 'references');
    expect(id).toContain('SRC__v1.0');
    expect(id).toContain('TGT-001');
    expect(id).toContain('references');
  });
});

// ── buildRelationshipEntry ────────────────────────────────────────────────────

describe('DocumentRelationshipsService — buildRelationshipEntry', () => {
  it('maps source metadata fields into entry', () => {
    const svc = makeService();
    const entry = svc.buildRelationshipEntry(
      MOCK_PROJECT,
      MOCK_SOURCE_METADATA,
      MOCK_RELATIONSHIP_INPUT,
      null,
    );
    expect(entry.sourceDocumentId).toBe('MOSS-CAT-901-SPEC-001__v1.0');
    expect(entry.sourceDocumentCode).toBe('MOSS-CAT-901-SPEC-001');
    expect(entry.sourceVersion).toBe('v1.0');
    expect(entry.relationshipType).toBe('references');
  });

  it('enriches target from master index when found', () => {
    const svc = makeService();
    const entry = svc.buildRelationshipEntry(
      MOCK_PROJECT,
      MOCK_SOURCE_METADATA,
      MOCK_RELATIONSHIP_INPUT,
      MOCK_MASTER_INDEX,
    );
    expect(entry.targetDocumentId).toBe('MOSS-CAT-901-DEC-001__v1.0');
    expect(entry.targetDocumentTitle).toBe('Architecture Decision Record');
    expect(entry.targetDocumentType).toBe('decision-record');
  });

  it('target remains partial when master index is null', () => {
    const svc = makeService();
    const entry = svc.buildRelationshipEntry(
      MOCK_PROJECT,
      MOCK_SOURCE_METADATA,
      MOCK_RELATIONSHIP_INPUT,
      null,
    );
    expect(entry.targetDocumentId).toBeNull();
    expect(entry.targetDocumentTitle).toBeNull();
    expect(entry.targetDocumentType).toBeNull();
    expect(entry.targetDocumentCode).toBe('MOSS-CAT-901-DEC-001');
  });

  it('target remains partial when target not found in master index', () => {
    const svc = makeService();
    const entry = svc.buildRelationshipEntry(
      MOCK_PROJECT,
      MOCK_SOURCE_METADATA,
      { ...MOCK_RELATIONSHIP_INPUT, targetDocumentCode: 'MOSS-CAT-999-UNKNOWN' },
      MOCK_MASTER_INDEX,
    );
    expect(entry.targetDocumentId).toBeNull();
    expect(entry.targetDocumentTitle).toBeNull();
  });

  it('createdAt is a valid ISO string', () => {
    const svc = makeService();
    const entry = svc.buildRelationshipEntry(
      MOCK_PROJECT,
      MOCK_SOURCE_METADATA,
      MOCK_RELATIONSHIP_INPUT,
      null,
    );
    expect(() => new Date(entry.createdAt)).not.toThrow();
  });
});

// ── renderMarkdownRelationships ───────────────────────────────────────────────

describe('DocumentRelationshipsService — renderMarkdownRelationships', () => {
  const buildRegister = () => {
    const svc = makeService();
    const entry = svc.buildRelationshipEntry(
      MOCK_PROJECT,
      MOCK_SOURCE_METADATA,
      MOCK_RELATIONSHIP_INPUT,
      MOCK_MASTER_INDEX,
    );
    return {
      projectId: MOCK_PROJECT.projectId,
      projectName: MOCK_PROJECT.projectName,
      clientName: MOCK_PROJECT.clientName,
      repositoryRoot: MOCK_PROJECT.repositoryRoot,
      lastUpdatedAt: '2026-07-02T00:00:00.000Z',
      totalRelationships: 1,
      relationships: [entry],
    };
  };

  it('markdown contains source document code', () => {
    const svc = makeService();
    const md = svc.renderMarkdownRelationships(buildRegister());
    expect(md).toContain('MOSS-CAT-901-SPEC-001');
  });

  it('markdown contains target document code', () => {
    const svc = makeService();
    const md = svc.renderMarkdownRelationships(buildRegister());
    expect(md).toContain('MOSS-CAT-901-DEC-001');
  });

  it('markdown contains relationship type', () => {
    const svc = makeService();
    const md = svc.renderMarkdownRelationships(buildRegister());
    expect(md).toContain('references');
  });
});

// ── getRelationships ──────────────────────────────────────────────────────────

describe('DocumentRelationshipsService — getRelationships', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns empty register when file does not exist', () => {
    mockFs.existsSync.mockReturnValue(false);
    const svc = makeService();
    const reg = svc.getRelationships(MOCK_PROJECT);
    expect(reg.totalRelationships).toBe(0);
    expect(reg.relationships).toHaveLength(0);
    expect(reg.projectId).toBe('physical-risk-moss');
  });

  it('returns parsed register when file exists', () => {
    const stored = {
      projectId: 'physical-risk-moss',
      projectName: 'MOSS Lean Revenue MVP',
      clientName: 'Physical Risk Consultancy',
      repositoryRoot: 'storage/repository/physical-risk/moss',
      lastUpdatedAt: '2026-07-02T00:00:00.000Z',
      totalRelationships: 1,
      relationships: [{ relationshipId: 'test-rel-id' }],
    };
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(JSON.stringify(stored) as unknown as Buffer);
    const svc = makeService();
    const reg = svc.getRelationships(MOCK_PROJECT);
    expect(reg.totalRelationships).toBe(1);
    expect(reg.relationships[0].relationshipId).toBe('test-rel-id');
  });

  it('returns empty register when file is corrupt JSON', () => {
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue('INVALID JSON' as unknown as Buffer);
    const svc = makeService();
    const reg = svc.getRelationships(MOCK_PROJECT);
    expect(reg.totalRelationships).toBe(0);
  });
});

// ── updateRelationshipsForApprovedDocument ────────────────────────────────────

describe('DocumentRelationshipsService — updateRelationshipsForApprovedDocument', () => {
  beforeEach(() => jest.clearAllMocks());

  const setupEmpty = () => {
    mockFs.existsSync.mockReturnValue(false);
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);
  };

  const getWrittenJson = () => {
    const call = mockFs.writeFileSync.mock.calls.find((c) =>
      String(c[0]).endsWith('document-relationships.json'),
    );
    return JSON.parse(String(call![1]));
  };

  it('creates document-relationships folder if missing', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateRelationshipsForApprovedDocument(MOCK_PROJECT, MOCK_SOURCE_METADATA, [MOCK_RELATIONSHIP_INPUT]);
    expect(mockFs.mkdirSync).toHaveBeenCalledWith(
      expect.stringContaining('document-relationships'),
      { recursive: true },
    );
  });

  it('writes document-relationships.json', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateRelationshipsForApprovedDocument(MOCK_PROJECT, MOCK_SOURCE_METADATA, [MOCK_RELATIONSHIP_INPUT]);
    const call = mockFs.writeFileSync.mock.calls.find((c) =>
      String(c[0]).endsWith('document-relationships.json'),
    );
    expect(call).toBeDefined();
  });

  it('writes document-relationships.md', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateRelationshipsForApprovedDocument(MOCK_PROJECT, MOCK_SOURCE_METADATA, [MOCK_RELATIONSHIP_INPUT]);
    const call = mockFs.writeFileSync.mock.calls.find((c) =>
      String(c[0]).endsWith('document-relationships.md'),
    );
    expect(call).toBeDefined();
  });

  it('creates relationship entry from approved document metadata', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateRelationshipsForApprovedDocument(MOCK_PROJECT, MOCK_SOURCE_METADATA, [MOCK_RELATIONSHIP_INPUT]);
    const written = getWrittenJson();
    expect(written.relationships).toHaveLength(1);
    expect(written.relationships[0].sourceDocumentCode).toBe('MOSS-CAT-901-SPEC-001');
    expect(written.relationships[0].targetDocumentCode).toBe('MOSS-CAT-901-DEC-001');
  });

  it('does nothing safely when no relationships are supplied', () => {
    setupEmpty();
    const svc = makeService();
    const result = svc.updateRelationshipsForApprovedDocument(MOCK_PROJECT, MOCK_SOURCE_METADATA, []);
    const written = getWrittenJson();
    expect(written.relationships).toHaveLength(0);
    expect(result.relationshipCount).toBe(0);
  });

  it('does nothing safely when relationships is undefined', () => {
    setupEmpty();
    const svc = makeService();
    const result = svc.updateRelationshipsForApprovedDocument(MOCK_PROJECT, MOCK_SOURCE_METADATA, undefined);
    const written = getWrittenJson();
    expect(written.relationships).toHaveLength(0);
    expect(result.relationshipCount).toBe(0);
  });

  it('avoids duplicate relationships', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateRelationshipsForApprovedDocument(MOCK_PROJECT, MOCK_SOURCE_METADATA, [MOCK_RELATIONSHIP_INPUT]);

    const firstJson = String(
      mockFs.writeFileSync.mock.calls.find((c) =>
        String(c[0]).endsWith('document-relationships.json'),
      )![1],
    );

    jest.clearAllMocks();
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(firstJson as unknown as Buffer);
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);

    svc.updateRelationshipsForApprovedDocument(MOCK_PROJECT, MOCK_SOURCE_METADATA, [MOCK_RELATIONSHIP_INPUT]);
    const written = getWrittenJson();
    expect(written.relationships).toHaveLength(1);
    expect(written.totalRelationships).toBe(1);
  });

  it('totalRelationships is correct', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateRelationshipsForApprovedDocument(MOCK_PROJECT, MOCK_SOURCE_METADATA, [MOCK_RELATIONSHIP_INPUT]);
    const written = getWrittenJson();
    expect(written.totalRelationships).toBe(1);
  });

  it('relationships are sorted by sourceDocumentCode, targetDocumentCode, relationshipType', () => {
    const existing = {
      projectId: 'physical-risk-moss',
      projectName: 'MOSS Lean Revenue MVP',
      clientName: 'Physical Risk Consultancy',
      repositoryRoot: 'storage/repository/physical-risk/moss',
      lastUpdatedAt: '2026-07-01T00:00:00.000Z',
      totalRelationships: 1,
      relationships: [
        {
          relationshipId: 'SPEC-002__v1.0::TGT-002::references',
          projectId: 'physical-risk-moss',
          sourceDocumentId: 'SPEC-002__v1.0',
          sourceDocumentCode: 'MOSS-CAT-901-SPEC-002',
          sourceDocumentTitle: 'Another Spec',
          sourceDocumentType: 'specification',
          sourceVersion: 'v1.0',
          targetDocumentId: null,
          targetDocumentCode: 'MOSS-CAT-901-TGT-002',
          targetDocumentTitle: null,
          targetDocumentType: null,
          targetVersion: 'v1.0',
          relationshipType: 'references',
          relationshipLabel: null,
          relationshipReason: null,
          createdAt: '2026-07-01T00:00:00.000Z',
          updatedAt: '2026-07-01T00:00:00.000Z',
        },
      ],
    };
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(JSON.stringify(existing) as unknown as Buffer);
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);

    const svc = makeService();
    svc.updateRelationshipsForApprovedDocument(MOCK_PROJECT, MOCK_SOURCE_METADATA, [MOCK_RELATIONSHIP_INPUT]);

    const written = getWrittenJson();
    expect(written.relationships).toHaveLength(2);
    expect(written.relationships[0].sourceDocumentCode).toBe('MOSS-CAT-901-SPEC-001');
    expect(written.relationships[1].sourceDocumentCode).toBe('MOSS-CAT-901-SPEC-002');
  });

  it('returns logical relationshipsPath in result', () => {
    setupEmpty();
    const svc = makeService();
    const result = svc.updateRelationshipsForApprovedDocument(MOCK_PROJECT, MOCK_SOURCE_METADATA, [MOCK_RELATIONSHIP_INPUT]);
    expect(result.relationshipsPath).toContain('document-relationships.json');
    expect(result.relationshipsPath).toContain('physical-risk/moss');
  });

  it('returns correct relationshipCount', () => {
    setupEmpty();
    const svc = makeService();
    const result = svc.updateRelationshipsForApprovedDocument(MOCK_PROJECT, MOCK_SOURCE_METADATA, [MOCK_RELATIONSHIP_INPUT]);
    expect(result.relationshipCount).toBe(1);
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
        totalRelationships: 0,
        relationships: [],
      }) as unknown as Buffer,
    );
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);

    const svc = makeService();
    svc.updateRelationshipsForApprovedDocument(MOCK_PROJECT, MOCK_SOURCE_METADATA, [MOCK_RELATIONSHIP_INPUT]);
    expect(mockFs.mkdirSync).not.toHaveBeenCalled();
  });
});
