import { ConflictException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { RepositoryStorageService } from './repository-storage.service';
import { CreateRepositoryDocumentDto } from '../dto/create-repository-document.dto';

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

// Absolute test storage root — resolved from monorepo root (cwd = apps/api in Jest)
const TEST_STORAGE_ROOT = path.resolve(process.cwd(), '../../test-storage-tmp');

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
      expect(jsonCall).toBeDefined();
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
});
