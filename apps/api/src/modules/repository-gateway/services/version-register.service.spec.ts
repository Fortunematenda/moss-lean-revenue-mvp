import * as fs from 'fs';
import { VersionRegisterService } from './version-register.service';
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

const MOCK_METADATA_V1: Record<string, unknown> = {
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
  summary: 'MVP scope definition.',
  createdBy: 'John Smith',
  approvedBy: 'Jane Doe',
  dateCreated: '2026-07-02',
  dateApproved: '2026-07-02',
};

const MOCK_METADATA_V2: Record<string, unknown> = {
  ...MOCK_METADATA_V1,
  documentId: 'MOSS-CAT-901-SPEC-001__v2.0',
  version: 'v2.0',
  storagePath:
    'storage/repository/physical-risk/moss/technical-specifications/specification/MOSS-CAT-901-SPEC-001/v2.0/',
};

function makeService(): VersionRegisterService {
  return new VersionRegisterService();
}

// ── getRegisterPath / getMarkdownRegisterPath ─────────────────────────────────

describe('VersionRegisterService — path helpers', () => {
  it('getRegisterPath returns logical JSON path under repositoryRoot', () => {
    const svc = makeService();
    const p = svc.getRegisterPath(MOCK_PROJECT);
    expect(p).toBe(
      'storage/repository/physical-risk/moss/version-register/version-register.json',
    );
  });

  it('getMarkdownRegisterPath returns logical MD path under repositoryRoot', () => {
    const svc = makeService();
    const p = svc.getMarkdownRegisterPath(MOCK_PROJECT);
    expect(p).toBe(
      'storage/repository/physical-risk/moss/version-register/version-register.md',
    );
  });
});

// ── compareVersions ───────────────────────────────────────────────────────────

describe('VersionRegisterService — compareVersions', () => {
  it('sorts v1.0 before v1.1', () => {
    const svc = makeService();
    expect(svc.compareVersions('v1.0', 'v1.1')).toBeLessThan(0);
  });

  it('sorts v1.1 before v2.0', () => {
    const svc = makeService();
    expect(svc.compareVersions('v1.1', 'v2.0')).toBeLessThan(0);
  });

  it('sorts v1.0 before v2.0', () => {
    const svc = makeService();
    expect(svc.compareVersions('v1.0', 'v2.0')).toBeLessThan(0);
  });

  it('returns 0 for equal versions', () => {
    const svc = makeService();
    expect(svc.compareVersions('v1.0', 'v1.0')).toBe(0);
  });

  it('sorts v2.0 after v1.0', () => {
    const svc = makeService();
    expect(svc.compareVersions('v2.0', 'v1.0')).toBeGreaterThan(0);
  });

  it('handles versions without v prefix', () => {
    const svc = makeService();
    expect(svc.compareVersions('1.0', '2.0')).toBeLessThan(0);
  });
});

// ── buildVersionEntry ─────────────────────────────────────────────────────────

describe('VersionRegisterService — buildVersionEntry', () => {
  it('maps metadata fields into entry correctly', () => {
    const svc = makeService();
    const entry = svc.buildVersionEntry(MOCK_METADATA_V1);
    expect(entry.documentId).toBe('MOSS-CAT-901-SPEC-001__v1.0');
    expect(entry.documentCode).toBe('MOSS-CAT-901-SPEC-001');
    expect(entry.version).toBe('v1.0');
    expect(entry.sectionKey).toBe('technical-specifications');
    expect(entry.storagePath).toContain('v1.0');
  });

  it('registeredAt is a valid ISO date string', () => {
    const svc = makeService();
    const entry = svc.buildVersionEntry(MOCK_METADATA_V1);
    expect(() => new Date(entry.registeredAt)).not.toThrow();
    expect(entry.registeredAt.length).toBeGreaterThan(0);
  });

  it('null-safe for missing optional fields', () => {
    const svc = makeService();
    const entry = svc.buildVersionEntry({ documentId: 'X__v1.0', documentCode: 'X' });
    expect(entry.fileType).toBeNull();
    expect(entry.sectionKey).toBeNull();
    expect(entry.approvedBy).toBeNull();
  });
});

// ── renderMarkdownRegister ────────────────────────────────────────────────────

describe('VersionRegisterService — renderMarkdownRegister', () => {
  const buildRegisterWithOneDoc = () => {
    const svc = makeService();
    const entry = svc.buildVersionEntry(MOCK_METADATA_V1);
    return {
      projectId: MOCK_PROJECT.projectId,
      projectName: MOCK_PROJECT.projectName,
      clientName: MOCK_PROJECT.clientName,
      repositoryRoot: MOCK_PROJECT.repositoryRoot,
      lastUpdatedAt: '2026-07-02T00:00:00.000Z',
      totalDocuments: 1,
      totalVersions: 1,
      documents: [
        {
          documentCode: 'MOSS-CAT-901-SPEC-001',
          documentTitle: 'Revenue Generation MVP Specification',
          documentType: 'specification',
          projectId: 'physical-risk-moss',
          sectionKey: 'technical-specifications',
          sectionDisplayName: 'Technical Specifications',
          latestVersion: 'v1.0',
          latestDocumentId: 'MOSS-CAT-901-SPEC-001__v1.0',
          latestStatus: 'approved',
          latestStoragePath: entry.storagePath,
          versions: [entry],
        },
      ],
    };
  };

  it('markdown contains document code', () => {
    const svc = makeService();
    const md = svc.renderMarkdownRegister(buildRegisterWithOneDoc());
    expect(md).toContain('MOSS-CAT-901-SPEC-001');
  });

  it('markdown contains document title', () => {
    const svc = makeService();
    const md = svc.renderMarkdownRegister(buildRegisterWithOneDoc());
    expect(md).toContain('Revenue Generation MVP Specification');
  });

  it('markdown contains version', () => {
    const svc = makeService();
    const md = svc.renderMarkdownRegister(buildRegisterWithOneDoc());
    expect(md).toContain('v1.0');
  });

  it('markdown contains section display name', () => {
    const svc = makeService();
    const md = svc.renderMarkdownRegister(buildRegisterWithOneDoc());
    expect(md).toContain('Technical Specifications');
  });

  it('markdown contains storage path', () => {
    const svc = makeService();
    const md = svc.renderMarkdownRegister(buildRegisterWithOneDoc());
    expect(md).toContain('technical-specifications');
  });
});

// ── getRegister ───────────────────────────────────────────────────────────────

describe('VersionRegisterService — getRegister', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns empty register when file does not exist', () => {
    mockFs.existsSync.mockReturnValue(false);
    const svc = makeService();
    const register = svc.getRegister(MOCK_PROJECT);
    expect(register.totalDocuments).toBe(0);
    expect(register.totalVersions).toBe(0);
    expect(register.documents).toHaveLength(0);
    expect(register.projectId).toBe('physical-risk-moss');
  });

  it('returns parsed register when file exists', () => {
    const stored = {
      projectId: 'physical-risk-moss',
      projectName: 'MOSS Lean Revenue MVP',
      clientName: 'Physical Risk Consultancy',
      repositoryRoot: 'storage/repository/physical-risk/moss',
      lastUpdatedAt: '2026-07-02T00:00:00.000Z',
      totalDocuments: 1,
      totalVersions: 1,
      documents: [{ documentCode: 'MOSS-CAT-901-SPEC-001', versions: [{ documentId: 'MOSS-CAT-901-SPEC-001__v1.0' }] }],
    };
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(JSON.stringify(stored) as unknown as Buffer);
    const svc = makeService();
    const register = svc.getRegister(MOCK_PROJECT);
    expect(register.totalDocuments).toBe(1);
    expect(register.documents[0].documentCode).toBe('MOSS-CAT-901-SPEC-001');
  });

  it('returns empty register when file is corrupt JSON', () => {
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue('INVALID JSON' as unknown as Buffer);
    const svc = makeService();
    const register = svc.getRegister(MOCK_PROJECT);
    expect(register.totalDocuments).toBe(0);
    expect(register.documents).toHaveLength(0);
  });
});

// ── updateVersionRegisterForApprovedDocument ──────────────────────────────────

describe('VersionRegisterService — updateVersionRegisterForApprovedDocument', () => {
  beforeEach(() => jest.clearAllMocks());

  const setupEmpty = () => {
    mockFs.existsSync.mockReturnValue(false);
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);
  };

  const getWrittenJson = () => {
    const call = mockFs.writeFileSync.mock.calls.find((c) =>
      String(c[0]).endsWith('version-register.json'),
    );
    return JSON.parse(String(call![1]));
  };

  it('creates version-register folder if missing', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateVersionRegisterForApprovedDocument(MOCK_PROJECT, MOCK_METADATA_V1);
    expect(mockFs.mkdirSync).toHaveBeenCalledWith(
      expect.stringContaining('version-register'),
      { recursive: true },
    );
  });

  it('writes version-register.json', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateVersionRegisterForApprovedDocument(MOCK_PROJECT, MOCK_METADATA_V1);
    const jsonCall = mockFs.writeFileSync.mock.calls.find((c) =>
      String(c[0]).endsWith('version-register.json'),
    );
    expect(jsonCall).toBeDefined();
  });

  it('writes version-register.md', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateVersionRegisterForApprovedDocument(MOCK_PROJECT, MOCK_METADATA_V1);
    const mdCall = mockFs.writeFileSync.mock.calls.find((c) =>
      String(c[0]).endsWith('version-register.md'),
    );
    expect(mdCall).toBeDefined();
  });

  it('adds new document with first version', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateVersionRegisterForApprovedDocument(MOCK_PROJECT, MOCK_METADATA_V1);
    const written = getWrittenJson();
    expect(written.documents).toHaveLength(1);
    expect(written.documents[0].documentCode).toBe('MOSS-CAT-901-SPEC-001');
    expect(written.documents[0].versions).toHaveLength(1);
    expect(written.documents[0].versions[0].version).toBe('v1.0');
  });

  it('totalDocuments is 1 after adding one document', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateVersionRegisterForApprovedDocument(MOCK_PROJECT, MOCK_METADATA_V1);
    const written = getWrittenJson();
    expect(written.totalDocuments).toBe(1);
  });

  it('totalVersions is 1 after adding one version', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateVersionRegisterForApprovedDocument(MOCK_PROJECT, MOCK_METADATA_V1);
    const written = getWrittenJson();
    expect(written.totalVersions).toBe(1);
  });

  it('adds second version under same documentCode', () => {
    const existingRegister = {
      projectId: 'physical-risk-moss',
      projectName: 'MOSS Lean Revenue MVP',
      clientName: 'Physical Risk Consultancy',
      repositoryRoot: 'storage/repository/physical-risk/moss',
      lastUpdatedAt: '2026-07-01T00:00:00.000Z',
      totalDocuments: 1,
      totalVersions: 1,
      documents: [
        {
          documentCode: 'MOSS-CAT-901-SPEC-001',
          documentTitle: 'Revenue Generation MVP Specification',
          documentType: 'specification',
          projectId: 'physical-risk-moss',
          sectionKey: 'technical-specifications',
          sectionDisplayName: 'Technical Specifications',
          latestVersion: 'v1.0',
          latestDocumentId: 'MOSS-CAT-901-SPEC-001__v1.0',
          latestStatus: 'approved',
          latestStoragePath: 'storage/repository/.../v1.0/',
          versions: [
            {
              documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
              documentCode: 'MOSS-CAT-901-SPEC-001',
              version: 'v1.0',
              status: 'approved',
              storagePath: 'storage/repository/.../v1.0/',
              registeredAt: '2026-07-01T00:00:00.000Z',
            },
          ],
        },
      ],
    };
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(JSON.stringify(existingRegister) as unknown as Buffer);
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);

    const svc = makeService();
    svc.updateVersionRegisterForApprovedDocument(MOCK_PROJECT, MOCK_METADATA_V2);

    const written = getWrittenJson();
    expect(written.totalDocuments).toBe(1);
    expect(written.totalVersions).toBe(2);
    expect(written.documents[0].versions).toHaveLength(2);
  });

  it('latestVersion is v2.0 after adding v2.0', () => {
    const existingRegister = {
      projectId: 'physical-risk-moss',
      projectName: 'MOSS Lean Revenue MVP',
      clientName: 'Physical Risk Consultancy',
      repositoryRoot: 'storage/repository/physical-risk/moss',
      lastUpdatedAt: '2026-07-01T00:00:00.000Z',
      totalDocuments: 1,
      totalVersions: 1,
      documents: [
        {
          documentCode: 'MOSS-CAT-901-SPEC-001',
          documentTitle: 'Revenue Generation MVP Specification',
          documentType: 'specification',
          projectId: 'physical-risk-moss',
          sectionKey: 'technical-specifications',
          sectionDisplayName: 'Technical Specifications',
          latestVersion: 'v1.0',
          latestDocumentId: 'MOSS-CAT-901-SPEC-001__v1.0',
          latestStatus: 'approved',
          latestStoragePath: 'storage/repository/.../v1.0/',
          versions: [
            {
              documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
              documentCode: 'MOSS-CAT-901-SPEC-001',
              version: 'v1.0',
              status: 'approved',
              storagePath: 'storage/repository/.../v1.0/',
              registeredAt: '2026-07-01T00:00:00.000Z',
            },
          ],
        },
      ],
    };
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(JSON.stringify(existingRegister) as unknown as Buffer);
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);

    const svc = makeService();
    svc.updateVersionRegisterForApprovedDocument(MOCK_PROJECT, MOCK_METADATA_V2);

    const written = getWrittenJson();
    expect(written.documents[0].latestVersion).toBe('v2.0');
  });

  it('versions are sorted semantically (v1.0 before v2.0)', () => {
    const existingRegister = {
      projectId: 'physical-risk-moss',
      projectName: 'MOSS Lean Revenue MVP',
      clientName: 'Physical Risk Consultancy',
      repositoryRoot: 'storage/repository/physical-risk/moss',
      lastUpdatedAt: '2026-07-01T00:00:00.000Z',
      totalDocuments: 1,
      totalVersions: 1,
      documents: [
        {
          documentCode: 'MOSS-CAT-901-SPEC-001',
          documentTitle: 'Revenue Generation MVP Specification',
          documentType: 'specification',
          projectId: 'physical-risk-moss',
          sectionKey: 'technical-specifications',
          sectionDisplayName: 'Technical Specifications',
          latestVersion: 'v1.0',
          latestDocumentId: 'MOSS-CAT-901-SPEC-001__v1.0',
          latestStatus: 'approved',
          latestStoragePath: 'storage/repository/.../v1.0/',
          versions: [
            {
              documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
              documentCode: 'MOSS-CAT-901-SPEC-001',
              version: 'v1.0',
              status: 'approved',
              storagePath: 'storage/repository/.../v1.0/',
              registeredAt: '2026-07-01T00:00:00.000Z',
            },
          ],
        },
      ],
    };
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(JSON.stringify(existingRegister) as unknown as Buffer);
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);

    const svc = makeService();
    svc.updateVersionRegisterForApprovedDocument(MOCK_PROJECT, MOCK_METADATA_V2);

    const written = getWrittenJson();
    expect(written.documents[0].versions[0].version).toBe('v1.0');
    expect(written.documents[0].versions[1].version).toBe('v2.0');
  });

  it('updates existing version entry rather than duplicating when same documentId', () => {
    const existingRegister = {
      projectId: 'physical-risk-moss',
      projectName: 'MOSS Lean Revenue MVP',
      clientName: 'Physical Risk Consultancy',
      repositoryRoot: 'storage/repository/physical-risk/moss',
      lastUpdatedAt: '2026-07-01T00:00:00.000Z',
      totalDocuments: 1,
      totalVersions: 1,
      documents: [
        {
          documentCode: 'MOSS-CAT-901-SPEC-001',
          documentTitle: 'Old Title',
          documentType: 'specification',
          projectId: 'physical-risk-moss',
          sectionKey: 'technical-specifications',
          sectionDisplayName: 'Technical Specifications',
          latestVersion: 'v1.0',
          latestDocumentId: 'MOSS-CAT-901-SPEC-001__v1.0',
          latestStatus: 'approved',
          latestStoragePath: 'storage/repository/.../v1.0/',
          versions: [
            {
              documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
              documentCode: 'MOSS-CAT-901-SPEC-001',
              documentTitle: 'Old Title',
              version: 'v1.0',
              status: 'approved',
              storagePath: 'storage/repository/.../v1.0/',
              registeredAt: '2026-07-01T00:00:00.000Z',
            },
          ],
        },
      ],
    };
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(JSON.stringify(existingRegister) as unknown as Buffer);
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);

    const svc = makeService();
    svc.updateVersionRegisterForApprovedDocument(MOCK_PROJECT, MOCK_METADATA_V1);

    const written = getWrittenJson();
    expect(written.documents[0].versions).toHaveLength(1);
    expect(written.totalVersions).toBe(1);
    expect(written.documents[0].documentTitle).toBe('Revenue Generation MVP Specification');
  });

  it('does not duplicate documentId', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateVersionRegisterForApprovedDocument(MOCK_PROJECT, MOCK_METADATA_V1);

    const firstJson = String(
      mockFs.writeFileSync.mock.calls.find((c) =>
        String(c[0]).endsWith('version-register.json'),
      )![1],
    );

    jest.clearAllMocks();
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(firstJson as unknown as Buffer);
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);

    svc.updateVersionRegisterForApprovedDocument(MOCK_PROJECT, MOCK_METADATA_V1);

    const written = getWrittenJson();
    expect(written.documents[0].versions).toHaveLength(1);
    expect(written.totalVersions).toBe(1);
  });

  it('documents are sorted by documentCode', () => {
    const existingRegister = {
      projectId: 'physical-risk-moss',
      projectName: 'MOSS Lean Revenue MVP',
      clientName: 'Physical Risk Consultancy',
      repositoryRoot: 'storage/repository/physical-risk/moss',
      lastUpdatedAt: '2026-07-01T00:00:00.000Z',
      totalDocuments: 1,
      totalVersions: 1,
      documents: [
        {
          documentCode: 'MOSS-CAT-901-GUIDE-001',
          documentTitle: 'Guide Doc',
          documentType: 'guide',
          projectId: 'physical-risk-moss',
          sectionKey: 'developer-packs',
          sectionDisplayName: 'Developer Packs',
          latestVersion: 'v1.0',
          latestDocumentId: 'MOSS-CAT-901-GUIDE-001__v1.0',
          latestStatus: 'approved',
          latestStoragePath: 'storage/repository/.../v1.0/',
          versions: [
            {
              documentId: 'MOSS-CAT-901-GUIDE-001__v1.0',
              documentCode: 'MOSS-CAT-901-GUIDE-001',
              version: 'v1.0',
              status: 'approved',
              storagePath: 'storage/repository/.../v1.0/',
              registeredAt: '2026-07-01T00:00:00.000Z',
            },
          ],
        },
      ],
    };
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(JSON.stringify(existingRegister) as unknown as Buffer);
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);

    const svc = makeService();
    svc.updateVersionRegisterForApprovedDocument(MOCK_PROJECT, MOCK_METADATA_V1);

    const written = getWrittenJson();
    expect(written.documents).toHaveLength(2);
    expect(written.documents[0].documentCode).toBe('MOSS-CAT-901-GUIDE-001');
    expect(written.documents[1].documentCode).toBe('MOSS-CAT-901-SPEC-001');
  });

  it('lastUpdatedAt is updated on write', () => {
    setupEmpty();
    const svc = makeService();
    svc.updateVersionRegisterForApprovedDocument(MOCK_PROJECT, MOCK_METADATA_V1);
    const written = getWrittenJson();
    expect(written.lastUpdatedAt).toBeDefined();
    expect(() => new Date(written.lastUpdatedAt)).not.toThrow();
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
        totalVersions: 0,
        documents: [],
      }) as unknown as Buffer,
    );
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);

    const svc = makeService();
    svc.updateVersionRegisterForApprovedDocument(MOCK_PROJECT, MOCK_METADATA_V1);
    expect(mockFs.mkdirSync).not.toHaveBeenCalled();
  });

  it('returns logical registerPath in result', () => {
    setupEmpty();
    const svc = makeService();
    const result = svc.updateVersionRegisterForApprovedDocument(MOCK_PROJECT, MOCK_METADATA_V1);
    expect(result.registerPath).toContain('version-register.json');
    expect(result.registerPath).toContain('physical-risk/moss');
  });

  it('returns logical markdownRegisterPath in result', () => {
    setupEmpty();
    const svc = makeService();
    const result = svc.updateVersionRegisterForApprovedDocument(MOCK_PROJECT, MOCK_METADATA_V1);
    expect(result.markdownRegisterPath).toContain('version-register.md');
  });
});
