import { ConflictException, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { RepositoryStorageService } from './repository-storage.service';
import { CreateRepositoryDocumentDto } from '../dto/create-repository-document.dto';
import { DocumentMetadata } from '../models/repository-document.model';

jest.mock('fs');

const mockFs = fs as jest.Mocked<typeof fs>;

const approvedDto: CreateRepositoryDocumentDto = {
  documentTitle: 'Revenue Generation MVP Spec',
  documentCode: 'MOSS-CAT-901-SPEC-001',
  projectName: 'MOSS Lean Revenue MVP',
  clientName: 'MOSS Internal',
  moduleCode: 'MOSS-CAT',
  moduleName: 'MOSS Categorisation Module',
  subModuleCode: '901',
  subModuleName: 'Revenue Generation',
  chapterCode: 'revenue-generation-mvp',
  chapterName: 'Revenue Generation MVP',
  documentType: 'specification',
  version: 'v1.0',
  status: 'approved',
  sourcePlatform: 'chatgpt',
  createdBy: 'John Smith',
  approvedBy: 'Jane Doe',
  dateCreated: '2026-07-02',
  dateApproved: '2026-07-02',
  tags: ['revenue', 'spec'],
  summary: 'MVP scope definition.',
  documentContent: '## Introduction\n\nThis document defines the MVP scope.',
};

const LOGICAL_STORAGE_PATH =
  'storage/repository/physical-risk/moss/modules/MOSS-CAT/901/revenue-generation-mvp/specification/v1.0/';

const TEST_STORAGE_ROOT = path.resolve(process.cwd(), '../../test-storage-tmp');

const sampleMetadata: DocumentMetadata = {
  documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
  documentTitle: 'Revenue Generation MVP Spec',
  documentCode: 'MOSS-CAT-901-SPEC-001',
  projectName: 'MOSS Lean Revenue MVP',
  clientName: 'MOSS Internal',
  moduleCode: 'MOSS-CAT',
  moduleName: 'MOSS Categorisation Module',
  subModuleCode: '901',
  subModuleName: 'Revenue Generation',
  chapterCode: 'revenue-generation-mvp',
  chapterName: 'Revenue Generation MVP',
  documentType: 'specification',
  version: 'v1.0',
  status: 'approved',
  sourcePlatform: 'chatgpt',
  createdBy: 'John Smith',
  approvedBy: 'Jane Doe',
  dateCreated: '2026-07-02',
  dateApproved: '2026-07-02',
  tags: ['revenue', 'spec'],
  summary: 'MVP scope definition.',
  storagePath: LOGICAL_STORAGE_PATH,
  createdAt: '2026-07-02T00:00:00.000Z',
};

describe('RepositoryStorageService', () => {
  let service: RepositoryStorageService;

  beforeEach(() => {
    process.env.REPOSITORY_STORAGE_ROOT = TEST_STORAGE_ROOT;
    service = new RepositoryStorageService();
    jest.clearAllMocks();
  });

  afterEach(() => {
    delete process.env.REPOSITORY_STORAGE_ROOT;
  });

  describe('writeApprovedDocument — path resolution', () => {
    it('resolves the physical folder under REPOSITORY_STORAGE_ROOT, not apps/api', () => {
      mockFs.existsSync.mockReturnValue(false);
      mockFs.mkdirSync.mockReturnValue(undefined);
      mockFs.writeFileSync.mockReturnValue(undefined);

      service.writeApprovedDocument(approvedDto, LOGICAL_STORAGE_PATH);

      const createdPath = String(mockFs.mkdirSync.mock.calls[0][0]);
      expect(createdPath).toContain('test-storage-tmp');
      expect(createdPath).not.toContain(path.join('apps', 'api', 'storage'));
      expect(createdPath).not.toContain(path.join('apps', 'api', 'src'));
    });

    it('physical path contains the correct sub-path segments', () => {
      mockFs.existsSync.mockReturnValue(false);
      mockFs.mkdirSync.mockReturnValue(undefined);
      mockFs.writeFileSync.mockReturnValue(undefined);

      service.writeApprovedDocument(approvedDto, LOGICAL_STORAGE_PATH);

      const createdPath = String(mockFs.mkdirSync.mock.calls[0][0]);
      expect(createdPath).toContain('MOSS-CAT');
      expect(createdPath).toContain('901');
      expect(createdPath).toContain('v1.0');
    });
  });

  describe('writeApprovedDocument — documentId', () => {
    it('returns a documentId in the format documentCode__version', () => {
      mockFs.existsSync.mockReturnValue(false);
      mockFs.mkdirSync.mockReturnValue(undefined);
      mockFs.writeFileSync.mockReturnValue(undefined);

      const result = service.writeApprovedDocument(approvedDto, LOGICAL_STORAGE_PATH);

      expect(result.documentId).toBe('MOSS-CAT-901-SPEC-001__v1.0');
    });

    it('includes documentId in metadata.json', () => {
      mockFs.existsSync.mockReturnValue(false);
      mockFs.mkdirSync.mockReturnValue(undefined);
      mockFs.writeFileSync.mockReturnValue(undefined);

      service.writeApprovedDocument(approvedDto, LOGICAL_STORAGE_PATH);

      const jsonCall = mockFs.writeFileSync.mock.calls.find((c) =>
        String(c[0]).endsWith('metadata.json'),
      );
      const parsed = JSON.parse(String(jsonCall![1]));
      expect(parsed.documentId).toBe('MOSS-CAT-901-SPEC-001__v1.0');
    });
  });

  describe('writeApprovedDocument — file writing', () => {
    it('creates the folder when it does not exist', () => {
      mockFs.existsSync.mockReturnValue(false);
      mockFs.mkdirSync.mockReturnValue(undefined);
      mockFs.writeFileSync.mockReturnValue(undefined);

      service.writeApprovedDocument(approvedDto, LOGICAL_STORAGE_PATH);

      expect(mockFs.mkdirSync).toHaveBeenCalledWith(
        expect.stringContaining('MOSS-CAT'),
        { recursive: true },
      );
    });

    it('writes document.md and metadata.json', () => {
      mockFs.existsSync.mockReturnValue(false);
      mockFs.mkdirSync.mockReturnValue(undefined);
      mockFs.writeFileSync.mockReturnValue(undefined);

      service.writeApprovedDocument(approvedDto, LOGICAL_STORAGE_PATH);

      const writtenFiles = mockFs.writeFileSync.mock.calls.map((c) => String(c[0]));
      expect(writtenFiles.some((f) => f.endsWith('document.md'))).toBe(true);
      expect(writtenFiles.some((f) => f.endsWith('metadata.json'))).toBe(true);
    });

    it('document.md contains documentContent', () => {
      mockFs.existsSync.mockReturnValue(false);
      mockFs.mkdirSync.mockReturnValue(undefined);
      mockFs.writeFileSync.mockReturnValue(undefined);

      service.writeApprovedDocument(approvedDto, LOGICAL_STORAGE_PATH);

      const mdCall = mockFs.writeFileSync.mock.calls.find((c) =>
        String(c[0]).endsWith('document.md'),
      );
      expect(mdCall).toBeDefined();
      expect(String(mdCall![1])).toContain('## Introduction');
    });

    it('metadata.json includes logical storagePath', () => {
      mockFs.existsSync.mockReturnValue(false);
      mockFs.mkdirSync.mockReturnValue(undefined);
      mockFs.writeFileSync.mockReturnValue(undefined);

      service.writeApprovedDocument(approvedDto, LOGICAL_STORAGE_PATH);

      const jsonCall = mockFs.writeFileSync.mock.calls.find((c) =>
        String(c[0]).endsWith('metadata.json'),
      );
      const parsed = JSON.parse(String(jsonCall![1]));
      expect(parsed.storagePath).toBe(LOGICAL_STORAGE_PATH);
      expect(parsed.documentTitle).toBe(approvedDto.documentTitle);
      expect(parsed.status).toBe('approved');
    });

    it('returns the correct logical paths', () => {
      mockFs.existsSync.mockReturnValue(false);
      mockFs.mkdirSync.mockReturnValue(undefined);
      mockFs.writeFileSync.mockReturnValue(undefined);

      const result = service.writeApprovedDocument(approvedDto, LOGICAL_STORAGE_PATH);

      expect(result.storagePath).toBe(LOGICAL_STORAGE_PATH);
      expect(result.documentPath).toContain('document.md');
      expect(result.metadataPath).toContain('metadata.json');
    });
  });

  describe('writeApprovedDocument — routing metadata in metadata.json', () => {
    const mockRouting = {
      projectId: 'physical-risk-moss',
      fileType: 'md',
      repositoryProvider: 'local',
      repositoryRoot: 'storage/repository/physical-risk/moss',
      sectionKey: 'technical-specifications',
      sectionDisplayName: 'Technical Specifications',
      routingReason: "Resolved via documentType fallback map: 'specification' → 'technical-specifications'",
      matchedRuleId: null,
      matchedRuleName: null,
    };

    const setup = () => {
      mockFs.existsSync.mockReturnValue(false);
      mockFs.mkdirSync.mockReturnValue(undefined);
      mockFs.writeFileSync.mockReturnValue(undefined);
    };

    const getWrittenMetadata = () => {
      const jsonCall = mockFs.writeFileSync.mock.calls.find((c) =>
        String(c[0]).endsWith('metadata.json'),
      );
      return JSON.parse(String(jsonCall![1]));
    };

    it('metadata.json includes projectId from routing', () => {
      setup();
      service.writeApprovedDocument(approvedDto, LOGICAL_STORAGE_PATH, mockRouting);
      expect(getWrittenMetadata().projectId).toBe('physical-risk-moss');
    });

    it('metadata.json includes fileType from routing', () => {
      setup();
      service.writeApprovedDocument(approvedDto, LOGICAL_STORAGE_PATH, mockRouting);
      expect(getWrittenMetadata().fileType).toBe('md');
    });

    it('metadata.json includes sectionKey from routing', () => {
      setup();
      service.writeApprovedDocument(approvedDto, LOGICAL_STORAGE_PATH, mockRouting);
      expect(getWrittenMetadata().sectionKey).toBe('technical-specifications');
    });

    it('metadata.json includes sectionDisplayName from routing', () => {
      setup();
      service.writeApprovedDocument(approvedDto, LOGICAL_STORAGE_PATH, mockRouting);
      expect(getWrittenMetadata().sectionDisplayName).toBe('Technical Specifications');
    });

    it('metadata.json includes routingReason from routing', () => {
      setup();
      service.writeApprovedDocument(approvedDto, LOGICAL_STORAGE_PATH, mockRouting);
      expect(getWrittenMetadata().routingReason).toContain('fallback');
    });

    it('metadata.json routing fields are null when no routing arg supplied', () => {
      setup();
      service.writeApprovedDocument(approvedDto, LOGICAL_STORAGE_PATH);
      const meta = getWrittenMetadata();
      expect(meta.projectId).toBeNull();
      expect(meta.sectionKey).toBeNull();
      expect(meta.routingReason).toBeNull();
    });
  });

  describe('writeApprovedDocument — conflict handling', () => {
    it('throws ConflictException when version folder already exists', () => {
      mockFs.existsSync.mockReturnValue(true);

      expect(() =>
        service.writeApprovedDocument(approvedDto, LOGICAL_STORAGE_PATH),
      ).toThrow(ConflictException);
    });

    it('does not write files when version folder already exists', () => {
      mockFs.existsSync.mockReturnValue(true);

      try {
        service.writeApprovedDocument(approvedDto, LOGICAL_STORAGE_PATH);
      } catch {
        // expected
      }

      expect(mockFs.writeFileSync).not.toHaveBeenCalled();
    });
  });

  describe('listDocuments', () => {
    it('returns an empty array when the storage root does not exist', () => {
      mockFs.existsSync.mockReturnValue(false);

      const result = service.listDocuments();

      expect(result).toEqual([]);
    });

    it('returns parsed metadata from all metadata.json files', () => {
      mockFs.existsSync.mockReturnValue(true);
      mockFs.readdirSync.mockReturnValue([
        { name: 'metadata.json', isDirectory: () => false } as unknown as fs.Dirent,
      ]);
      mockFs.readFileSync.mockReturnValue(JSON.stringify(sampleMetadata));

      const result = service.listDocuments();

      expect(result).toHaveLength(1);
      expect(result[0].documentId).toBe('MOSS-CAT-901-SPEC-001__v1.0');
    });

    it('skips files that cannot be parsed', () => {
      mockFs.existsSync.mockReturnValue(true);
      mockFs.readdirSync.mockReturnValue([
        { name: 'metadata.json', isDirectory: () => false } as unknown as fs.Dirent,
      ]);
      mockFs.readFileSync.mockReturnValue('NOT VALID JSON');

      const result = service.listDocuments();

      expect(result).toHaveLength(0);
    });
  });

  describe('findDocumentById', () => {
    it('returns document metadata when documentId matches', () => {
      mockFs.existsSync.mockReturnValue(true);
      mockFs.readdirSync.mockReturnValue([
        { name: 'metadata.json', isDirectory: () => false } as unknown as fs.Dirent,
      ]);
      mockFs.readFileSync.mockReturnValue(JSON.stringify(sampleMetadata));

      const result = service.findDocumentById('MOSS-CAT-901-SPEC-001__v1.0');

      expect(result.documentId).toBe('MOSS-CAT-901-SPEC-001__v1.0');
      expect(result.documentTitle).toBe('Revenue Generation MVP Spec');
    });

    it('throws NotFoundException when documentId does not exist', () => {
      mockFs.existsSync.mockReturnValue(true);
      mockFs.readdirSync.mockReturnValue([
        { name: 'metadata.json', isDirectory: () => false } as unknown as fs.Dirent,
      ]);
      mockFs.readFileSync.mockReturnValue(JSON.stringify(sampleMetadata));

      expect(() => service.findDocumentById('INVALID-ID')).toThrow(NotFoundException);
    });

    it('includes documentContent when includeContent is true', () => {
      mockFs.existsSync.mockReturnValue(true);
      mockFs.readdirSync.mockReturnValue([
        { name: 'metadata.json', isDirectory: () => false } as unknown as fs.Dirent,
      ]);
      mockFs.readFileSync
        .mockReturnValueOnce(JSON.stringify(sampleMetadata))
        .mockReturnValueOnce('## Introduction\n\nContent here');

      const result = service.findDocumentById('MOSS-CAT-901-SPEC-001__v1.0', true);

      expect(result.documentContent).toContain('## Introduction');
    });

    it('does not include documentContent when includeContent is false', () => {
      mockFs.existsSync.mockReturnValue(true);
      mockFs.readdirSync.mockReturnValue([
        { name: 'metadata.json', isDirectory: () => false } as unknown as fs.Dirent,
      ]);
      mockFs.readFileSync.mockReturnValue(JSON.stringify(sampleMetadata));

      const result = service.findDocumentById('MOSS-CAT-901-SPEC-001__v1.0', false);

      expect(result.documentContent).toBeUndefined();
    });
  });

  describe('applyDocumentFilters', () => {
    const doc2: DocumentMetadata = {
      ...sampleMetadata,
      documentId: 'MOSS-CAT-901-GUIDE-001__v1.0',
      documentTitle: 'Risk Assessment Guide',
      documentCode: 'MOSS-CAT-901-GUIDE-001',
      documentType: 'guide',
      moduleCode: 'MOSS-HAZ',
      tags: ['risk', 'assessment'],
    };

    const docs = [sampleMetadata, doc2];

    it('filters by documentCode (exact match)', () => {
      const result = service.applyDocumentFilters(docs, {
        documentCode: 'MOSS-CAT-901-SPEC-001',
      });
      expect(result).toHaveLength(1);
      expect(result[0].documentCode).toBe('MOSS-CAT-901-SPEC-001');
    });

    it('filters by documentTitle (case-insensitive partial match)', () => {
      const result = service.applyDocumentFilters(docs, { documentTitle: 'risk' });
      expect(result).toHaveLength(1);
      expect(result[0].documentTitle).toBe('Risk Assessment Guide');
    });

    it('filters by moduleCode', () => {
      const result = service.applyDocumentFilters(docs, { moduleCode: 'MOSS-HAZ' });
      expect(result).toHaveLength(1);
      expect(result[0].moduleCode).toBe('MOSS-HAZ');
    });

    it('filters by documentType', () => {
      const result = service.applyDocumentFilters(docs, { documentType: 'guide' });
      expect(result).toHaveLength(1);
      expect(result[0].documentType).toBe('guide');
    });

    it('filters by tag', () => {
      const result = service.applyDocumentFilters(docs, { tag: 'assessment' });
      expect(result).toHaveLength(1);
      expect(result[0].documentId).toBe('MOSS-CAT-901-GUIDE-001__v1.0');
    });

    it('returns all documents when no filters are applied', () => {
      const result = service.applyDocumentFilters(docs, {});
      expect(result).toHaveLength(2);
    });

    it('returns empty array when no documents match', () => {
      const result = service.applyDocumentFilters(docs, { documentCode: 'NONEXISTENT' });
      expect(result).toHaveLength(0);
    });
  });
});
