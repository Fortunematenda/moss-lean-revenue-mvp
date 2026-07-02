import { BadRequestException, ConflictException } from '@nestjs/common';
import { RepositoryGatewayService } from './repository-gateway.service';
import { RepositoryStorageService } from './services/repository-storage.service';
import { CreateRepositoryDocumentDto } from './dto/create-repository-document.dto';

jest.mock('./services/repository-storage.service');

const mockStorageService = {
  writeApprovedDocument: jest.fn(),
};

const baseApprovedDto: CreateRepositoryDocumentDto = {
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

const baseDraftDto: CreateRepositoryDocumentDto = {
  ...baseApprovedDto,
  status: 'draft',
  version: 'v0.1',
  approvedBy: undefined,
  dateApproved: undefined,
  documentContent: undefined,
};

describe('RepositoryGatewayService', () => {
  let service: RepositoryGatewayService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new RepositoryGatewayService(
      mockStorageService as unknown as RepositoryStorageService,
    );
  });

  describe('create — approved document', () => {
    it('calls storageService.writeApprovedDocument for approved docs', () => {
      mockStorageService.writeApprovedDocument.mockReturnValue({
        storagePath: 'storage/repository/.../v1.0/',
        documentPath: 'storage/repository/.../v1.0/document.md',
        metadataPath: 'storage/repository/.../v1.0/metadata.json',
      });

      service.create(baseApprovedDto);

      expect(mockStorageService.writeApprovedDocument).toHaveBeenCalledTimes(1);
    });

    it('returns storedFiles with document and metadata paths', () => {
      mockStorageService.writeApprovedDocument.mockReturnValue({
        storagePath: 'storage/repository/.../v1.0/',
        documentPath: 'storage/repository/.../v1.0/document.md',
        metadataPath: 'storage/repository/.../v1.0/metadata.json',
      });

      const result = service.create(baseApprovedDto);

      expect(result.storedFiles).toBeDefined();
      expect(result.storedFiles!.documentPath).toContain('document.md');
      expect(result.storedFiles!.metadataPath).toContain('metadata.json');
    });

    it('returns a storagePath on the document', () => {
      mockStorageService.writeApprovedDocument.mockReturnValue({
        storagePath: 'storage/repository/.../v1.0/',
        documentPath: 'storage/repository/.../v1.0/document.md',
        metadataPath: 'storage/repository/.../v1.0/metadata.json',
      });

      const result = service.create(baseApprovedDto);

      expect(result.document.storagePath).not.toBeNull();
      expect(result.document.storagePath).toContain('MOSS-CAT');
    });

    it('message confirms document was written to local repository', () => {
      mockStorageService.writeApprovedDocument.mockReturnValue({
        storagePath: 'storage/repository/.../v1.0/',
        documentPath: 'storage/repository/.../v1.0/document.md',
        metadataPath: 'storage/repository/.../v1.0/metadata.json',
      });

      const result = service.create(baseApprovedDto);

      expect(result.message).toContain('written to local repository');
    });

    it('throws BadRequestException when documentContent is missing for approved doc', () => {
      const dto = { ...baseApprovedDto, documentContent: undefined };

      expect(() => service.create(dto)).toThrow(BadRequestException);
    });

    it('propagates ConflictException from storage service', () => {
      mockStorageService.writeApprovedDocument.mockImplementation(() => {
        throw new ConflictException('Version folder already exists');
      });

      expect(() => service.create(baseApprovedDto)).toThrow(ConflictException);
    });
  });

  describe('create — draft document', () => {
    it('does not call storageService for draft documents', () => {
      service.create(baseDraftDto);

      expect(mockStorageService.writeApprovedDocument).not.toHaveBeenCalled();
    });

    it('returns null storagePath for draft documents', () => {
      const result = service.create(baseDraftDto);

      expect(result.document.storagePath).toBeNull();
    });

    it('returns no storedFiles for draft documents', () => {
      const result = service.create(baseDraftDto);

      expect(result.storedFiles).toBeUndefined();
    });

    it('message mentions document is outside official repository', () => {
      const result = service.create(baseDraftDto);

      expect(result.message).toContain('outside the official repository');
    });
  });

  describe('create — review document', () => {
    it('does not call storageService for review documents', () => {
      const reviewDto = { ...baseDraftDto, status: 'review' as const };

      service.create(reviewDto);

      expect(mockStorageService.writeApprovedDocument).not.toHaveBeenCalled();
    });
  });

  describe('create — validation failures', () => {
    it('throws BadRequestException for invalid status', () => {
      const dto = { ...baseApprovedDto, status: 'published' } as unknown as CreateRepositoryDocumentDto;

      expect(() => service.create(dto)).toThrow(BadRequestException);
    });

    it('throws BadRequestException for invalid version format', () => {
      const dto = { ...baseApprovedDto, version: '1.0' };

      expect(() => service.create(dto)).toThrow(BadRequestException);
    });

    it('throws BadRequestException for approved doc with v0.x version', () => {
      const dto = { ...baseApprovedDto, version: 'v0.3' };

      expect(() => service.create(dto)).toThrow(BadRequestException);
    });

    it('does not call storageService when validation fails', () => {
      const dto = { ...baseApprovedDto, documentTitle: '' };

      try {
        service.create(dto);
      } catch {
        // expected
      }

      expect(mockStorageService.writeApprovedDocument).not.toHaveBeenCalled();
    });
  });
});
