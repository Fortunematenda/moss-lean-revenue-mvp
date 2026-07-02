import { NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import { ProjectRegistryService, DEFAULT_PROJECT_ID } from './project-registry.service';
import { DEFAULT_DIRECTORY_SECTIONS, DEFAULT_DIRECTORY_TEMPLATE_ID } from '../data/default-directory-template';

jest.mock('fs');

const mockFs = fs as jest.Mocked<typeof fs>;

const MOCK_REGISTRY = {
  projects: [
    {
      projectId: 'physical-risk-moss',
      projectName: 'MOSS Lean Revenue MVP',
      clientName: 'Physical Risk Consultancy',
      repositoryProvider: 'local',
      repositoryRoot: 'storage/repository/physical-risk/moss',
      defaultDirectoryTemplateId: 'rfp-001-standard',
      sections: DEFAULT_DIRECTORY_SECTIONS.map((s) => ({ ...s })),
      routingRules: [],
      allowedSources: [
        'chatgpt',
        'claude',
        'gemini',
        'microsoft-word',
        'local-folder',
        'website-workflow',
        'manual',
      ],
      allowedFileTypes: ['md', 'json', 'docx', 'pdf', 'txt'],
      notionConfig: {
        workspaceId: '',
        rootPageId: '',
        databaseIds: {},
        enabled: false,
      },
      createdAt: '2026-07-02T00:00:00.000Z',
      updatedAt: '2026-07-02T00:00:00.000Z',
    },
  ],
};

function makeService(): ProjectRegistryService {
  const svc = new ProjectRegistryService();
  svc.clearCache();
  return svc;
}

function setupMockRegistry() {
  mockFs.existsSync.mockReturnValue(true);
  mockFs.readFileSync.mockReturnValue(JSON.stringify(MOCK_REGISTRY) as unknown as Buffer);
}

// ── Default Directory Template ────────────────────────────────────────────────

describe('DefaultDirectoryTemplate', () => {
  it('has exactly 19 sections', () => {
    expect(DEFAULT_DIRECTORY_SECTIONS.length).toBe(19);
  });

  it('section order is 1 through 19 in sequence', () => {
    const orders = DEFAULT_DIRECTORY_SECTIONS.map((s) => s.order);
    expect(orders).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]);
  });

  it('all section keys are unique', () => {
    const keys = DEFAULT_DIRECTORY_SECTIONS.map((s) => s.sectionKey);
    expect(new Set(keys).size).toBe(DEFAULT_DIRECTORY_SECTIONS.length);
  });

  it('all section displayNames are unique', () => {
    const names = DEFAULT_DIRECTORY_SECTIONS.map((s) => s.displayName);
    expect(new Set(names).size).toBe(DEFAULT_DIRECTORY_SECTIONS.length);
  });

  it('all sections are enabled by default', () => {
    for (const section of DEFAULT_DIRECTORY_SECTIONS) {
      expect(section.enabled).toBe(true);
    }
  });

  it('all sections have at least one accepted document type', () => {
    for (const section of DEFAULT_DIRECTORY_SECTIONS) {
      expect(section.acceptedDocumentTypes.length).toBeGreaterThan(0);
    }
  });

  it('templateId is rfp-001-standard', () => {
    expect(DEFAULT_DIRECTORY_TEMPLATE_ID).toBe('rfp-001-standard');
  });

  it('contains exactly the 19 expected section keys', () => {
    const keys = DEFAULT_DIRECTORY_SECTIONS.map((s) => s.sectionKey);
    expect(keys).toEqual([
      'product-architecture',
      'enterprise-architecture',
      'functional-specifications',
      'technical-specifications',
      'api-specifications',
      'data-models',
      'business-rules',
      'governance-standards',
      'operating-procedures',
      'developer-packs',
      'research-library',
      'marketing-assets',
      'articles',
      'templates',
      'decisions',
      'meeting-records',
      'release-notes',
      'version-register',
      'master-document-index',
    ]);
  });
});

// ── ProjectRegistryService ────────────────────────────────────────────────────

describe('ProjectRegistryService — loading', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('throws clear error when registry file does not exist', () => {
    mockFs.existsSync.mockReturnValue(false);
    const svc = makeService();
    expect(() => svc.findAll()).toThrow('Project registry not found');
  });

  it('throws clear error when registry JSON is invalid', () => {
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue('not valid json' as unknown as Buffer);
    const svc = makeService();
    expect(() => svc.findAll()).toThrow('Failed to parse project registry');
  });

  it('loads successfully when registry file exists', () => {
    setupMockRegistry();
    const svc = makeService();
    const all = svc.findAll();
    expect(all).toHaveLength(1);
  });

  it('caches after first load — readFileSync called once for multiple calls', () => {
    setupMockRegistry();
    const svc = makeService();
    svc.findAll();
    svc.findAll();
    svc.findAll();
    expect(mockFs.readFileSync).toHaveBeenCalledTimes(1);
  });

  it('clearCache forces reload on next call', () => {
    setupMockRegistry();
    const svc = makeService();
    svc.findAll();
    svc.clearCache();
    svc.findAll();
    expect(mockFs.readFileSync).toHaveBeenCalledTimes(2);
  });
});

describe('ProjectRegistryService — findAll', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setupMockRegistry();
  });

  it('returns all projects', () => {
    const svc = makeService();
    const all = svc.findAll();
    expect(all.length).toBe(1);
  });

  it('default project physical-risk-moss exists', () => {
    const svc = makeService();
    const all = svc.findAll();
    expect(all.some((p) => p.projectId === 'physical-risk-moss')).toBe(true);
  });
});

describe('ProjectRegistryService — findByProjectId', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setupMockRegistry();
  });

  it('returns project for known projectId', () => {
    const svc = makeService();
    const project = svc.findByProjectId('physical-risk-moss');
    expect(project.projectId).toBe('physical-risk-moss');
    expect(project.projectName).toBe('MOSS Lean Revenue MVP');
    expect(project.clientName).toBe('Physical Risk Consultancy');
  });

  it('throws NotFoundException for unknown projectId', () => {
    const svc = makeService();
    expect(() => svc.findByProjectId('unknown-project')).toThrow(NotFoundException);
  });

  it('NotFoundException message names the unknown projectId', () => {
    const svc = makeService();
    expect(() => svc.findByProjectId('unknown-xyz')).toThrow('unknown-xyz');
  });
});

describe('ProjectRegistryService — getDefaultProject', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setupMockRegistry();
  });

  it('DEFAULT_PROJECT_ID is physical-risk-moss', () => {
    expect(DEFAULT_PROJECT_ID).toBe('physical-risk-moss');
  });

  it('returns default project', () => {
    const svc = makeService();
    const project = svc.getDefaultProject();
    expect(project.projectId).toBe('physical-risk-moss');
  });

  it('default project uses repositoryProvider local', () => {
    const svc = makeService();
    const project = svc.getDefaultProject();
    expect(project.repositoryProvider).toBe('local');
  });

  it('default project uses defaultDirectoryTemplateId rfp-001-standard', () => {
    const svc = makeService();
    const project = svc.getDefaultProject();
    expect(project.defaultDirectoryTemplateId).toBe('rfp-001-standard');
  });

  it('default project repositoryRoot is storage/repository/physical-risk/moss', () => {
    const svc = makeService();
    const project = svc.getDefaultProject();
    expect(project.repositoryRoot).toBe('storage/repository/physical-risk/moss');
  });
});

describe('ProjectRegistryService — getEnabledSections', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setupMockRegistry();
  });

  it('returns only enabled sections', () => {
    const svc = makeService();
    const sections = svc.getEnabledSections('physical-risk-moss');
    expect(sections.every((s) => s.enabled)).toBe(true);
  });

  it('default project has 19 enabled sections', () => {
    const svc = makeService();
    const sections = svc.getEnabledSections('physical-risk-moss');
    expect(sections.length).toBe(19);
  });
});

describe('ProjectRegistryService — findSectionByKey', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setupMockRegistry();
  });

  it('returns section for known sectionKey', () => {
    const svc = makeService();
    const section = svc.findSectionByKey('physical-risk-moss', 'functional-specifications');
    expect(section.sectionKey).toBe('functional-specifications');
    expect(section.displayName).toBe('Functional Specifications');
  });

  it('throws NotFoundException for unknown sectionKey', () => {
    const svc = makeService();
    expect(() =>
      svc.findSectionByKey('physical-risk-moss', 'unknown-section'),
    ).toThrow(NotFoundException);
  });

  it('NotFoundException message names the unknown sectionKey', () => {
    const svc = makeService();
    expect(() =>
      svc.findSectionByKey('physical-risk-moss', 'no-such-section'),
    ).toThrow('no-such-section');
  });

  it('returns product-architecture section correctly', () => {
    const svc = makeService();
    const section = svc.findSectionByKey('physical-risk-moss', 'product-architecture');
    expect(section.order).toBe(1);
    expect(section.enabled).toBe(true);
  });
});

describe('ProjectRegistryService — allowedSources', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setupMockRegistry();
  });

  it('returns allowed sources for default project', () => {
    const svc = makeService();
    const sources = svc.getAllowedSources('physical-risk-moss');
    expect(sources.length).toBeGreaterThan(0);
  });

  it('default project allows chatgpt', () => {
    const svc = makeService();
    expect(svc.isSourceAllowed('physical-risk-moss', 'chatgpt')).toBe(true);
  });

  it('default project allows claude', () => {
    const svc = makeService();
    expect(svc.isSourceAllowed('physical-risk-moss', 'claude')).toBe(true);
  });

  it('default project allows microsoft-word', () => {
    const svc = makeService();
    expect(svc.isSourceAllowed('physical-risk-moss', 'microsoft-word')).toBe(true);
  });

  it('default project does not allow unknown-source', () => {
    const svc = makeService();
    expect(svc.isSourceAllowed('physical-risk-moss', 'unknown-source')).toBe(false);
  });
});

describe('ProjectRegistryService — allowedFileTypes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setupMockRegistry();
  });

  it('returns allowed file types for default project', () => {
    const svc = makeService();
    const types = svc.getAllowedFileTypes('physical-risk-moss');
    expect(types.length).toBeGreaterThan(0);
  });

  it('default project allows md', () => {
    const svc = makeService();
    expect(svc.isFileTypeAllowed('physical-risk-moss', 'md')).toBe(true);
  });

  it('default project allows pdf', () => {
    const svc = makeService();
    expect(svc.isFileTypeAllowed('physical-risk-moss', 'pdf')).toBe(true);
  });

  it('default project does not allow exe', () => {
    const svc = makeService();
    expect(svc.isFileTypeAllowed('physical-risk-moss', 'exe')).toBe(false);
  });
});
