import { ConflictException } from '@nestjs/common';
import * as fs from 'fs';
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

const storagePath =
  'storage/repository/physical-risk/moss/modules/MOSS-CAT/901/revenue-generation-mvp/specification/v1.0/';

describe('RepositoryStorageService', () => {
  let service: RepositoryStorageService;

  beforeEach(() => {
    service = new RepositoryStorageService();
    jest.clearAllMocks();
  });

  describe('writeApprovedDocument', () => {
    it('creates the folder when it does not exist', () => {
      mockFs.existsSync.mockReturnValue(false);
      mockFs.mkdirSync.mockReturnValue(undefined);
      mockFs.writeFileSync.mockReturnValue(undefined);

      service.writeApprovedDocument(approvedDto, storagePath);

      expect(mockFs.mkdirSync).toHaveBeenCalledWith(
        expect.stringContaining('MOSS-CAT'),
        { recursive: true },
      );
    });

    it('writes document.md and metadata.json', () => {
      mockFs.existsSync.mockReturnValue(false);
      mockFs.mkdirSync.mockReturnValue(undefined);
      mockFs.writeFileSync.mockReturnValue(undefined);

      service.writeApprovedDocument(approvedDto, storagePath);

      const calls = mockFs.writeFileSync.mock.calls;
      const writtenFiles = calls.map((c) => String(c[0]));

      expect(writtenFiles.some((f) => f.endsWith('document.md'))).toBe(true);
      expect(writtenFiles.some((f) => f.endsWith('metadata.json'))).toBe(true);
    });

    it('document.md contains documentContent', () => {
      mockFs.existsSync.mockReturnValue(false);
      mockFs.mkdirSync.mockReturnValue(undefined);
      mockFs.writeFileSync.mockReturnValue(undefined);

      service.writeApprovedDocument(approvedDto, storagePath);

      const mdCall = mockFs.writeFileSync.mock.calls.find((c) =>
        String(c[0]).endsWith('document.md'),
      );
      expect(mdCall).toBeDefined();
      expect(String(mdCall![1])).toContain('## Introduction');
    });

    it('metadata.json includes storagePath', () => {
      mockFs.existsSync.mockReturnValue(false);
      mockFs.mkdirSync.mockReturnValue(undefined);
      mockFs.writeFileSync.mockReturnValue(undefined);

      service.writeApprovedDocument(approvedDto, storagePath);

      const jsonCall = mockFs.writeFileSync.mock.calls.find((c) =>
        String(c[0]).endsWith('metadata.json'),
      );
      expect(jsonCall).toBeDefined();
      const parsed = JSON.parse(String(jsonCall![1]));
      expect(parsed.storagePath).toBe(storagePath);
      expect(parsed.documentTitle).toBe(approvedDto.documentTitle);
      expect(parsed.status).toBe('approved');
    });

    it('returns the correct paths', () => {
      mockFs.existsSync.mockReturnValue(false);
      mockFs.mkdirSync.mockReturnValue(undefined);
      mockFs.writeFileSync.mockReturnValue(undefined);

      const result = service.writeApprovedDocument(approvedDto, storagePath);

      expect(result.storagePath).toBe(storagePath);
      expect(result.documentPath).toContain('document.md');
      expect(result.metadataPath).toContain('metadata.json');
    });

    it('throws ConflictException when version folder already exists', () => {
      mockFs.existsSync.mockReturnValue(true);

      expect(() =>
        service.writeApprovedDocument(approvedDto, storagePath),
      ).toThrow(ConflictException);
    });

    it('does not write files when version folder already exists', () => {
      mockFs.existsSync.mockReturnValue(true);

      try {
        service.writeApprovedDocument(approvedDto, storagePath);
      } catch {
        // expected
      }

      expect(mockFs.writeFileSync).not.toHaveBeenCalled();
    });
  });
});
