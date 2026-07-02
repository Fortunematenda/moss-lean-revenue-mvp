import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { RepositoryGatewayService } from './repository-gateway.service';
import { RepositoryStorageService } from './services/repository-storage.service';
import { CreateRepositoryDocumentDto } from './dto/create-repository-document.dto';
import { DocumentMetadata } from './models/repository-document.model';

jest.mock('./services/repository-storage.service');

const mockStorageService = {
  writeApprovedDocument: jest.fn(),
  listDocuments: jest.fn(),
  findDocumentById: jest.fn(),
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
        documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
        storagePath: 'storage/repository/.../v1.0/',
        documentPath: 'storage/repository/.../v1.0/document.md',
        metadataPath: 'storage/repository/.../v1.0/metadata.json',
      });

      service.create(baseApprovedDto);

      expect(mockStorageService.writeApprovedDocument).toHaveBeenCalledTimes(1);
    });

    it('returns storedFiles with document and metadata paths', () => {
      mockStorageService.writeApprovedDocument.mockReturnValue({
        documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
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
        documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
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
        documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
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

    it('returns documentId in the response', () => {
      mockStorageService.writeApprovedDocument.mockReturnValue({
        documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
        storagePath: 'storage/repository/.../v1.0/',
        documentPath: 'storage/repository/.../v1.0/document.md',
        metadataPath: 'storage/repository/.../v1.0/metadata.json',
      });

      const result = service.create(baseApprovedDto);

      expect(result.document.documentId).toBe('MOSS-CAT-901-SPEC-001__v1.0');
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

  describe('findAll', () => {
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
      storagePath: 'storage/repository/.../v1.0/',
      createdAt: '2026-07-02T00:00:00.000Z',
    };

    it('returns documents from storage service', () => {
      mockStorageService.listDocuments.mockReturnValue([sampleMetadata]);

      const result = service.findAll();

      expect(result.documents).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('passes filters to storage service', () => {
      mockStorageService.listDocuments.mockReturnValue([sampleMetadata]);

      service.findAll({ moduleCode: 'MOSS-CAT' });

      expect(mockStorageService.listDocuments).toHaveBeenCalledWith({ moduleCode: 'MOSS-CAT' });
    });

    it('returns empty array when no documents stored', () => {
      mockStorageService.listDocuments.mockReturnValue([]);

      const result = service.findAll();

      expect(result.documents).toHaveLength(0);
      expect(result.total).toBe(0);
    });

    it('draft documents do not appear (storage only contains approved)', () => {
      mockStorageService.listDocuments.mockReturnValue([]);

      const result = service.findAll();

      expect(result.documents.some((d) => d.status === 'draft')).toBe(false);
    });
  });

  describe('findOne', () => {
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
      storagePath: 'storage/repository/.../v1.0/',
      createdAt: '2026-07-02T00:00:00.000Z',
    };

    it('returns document for valid documentId', () => {
      mockStorageService.findDocumentById.mockReturnValue(sampleMetadata);

      const result = service.findOne('MOSS-CAT-901-SPEC-001__v1.0');

      expect(result.document.documentId).toBe('MOSS-CAT-901-SPEC-001__v1.0');
    });

    it('passes includeContent flag to storage service', () => {
      mockStorageService.findDocumentById.mockReturnValue({
        ...sampleMetadata,
        documentContent: '## Content',
      });

      service.findOne('MOSS-CAT-901-SPEC-001__v1.0', true);

      expect(mockStorageService.findDocumentById).toHaveBeenCalledWith(
        'MOSS-CAT-901-SPEC-001__v1.0',
        true,
      );
    });

    it('propagates NotFoundException for unknown documentId', () => {
      mockStorageService.findDocumentById.mockImplementation(() => {
        throw new NotFoundException('Document not found: INVALID');
      });

      expect(() => service.findOne('INVALID')).toThrow(NotFoundException);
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
