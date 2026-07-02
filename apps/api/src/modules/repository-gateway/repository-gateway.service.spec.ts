import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { RepositoryGatewayService } from './repository-gateway.service';
import { RepositoryStorageService } from './services/repository-storage.service';
import { RepositoryRoutingService } from './services/repository-routing.service';
import { MasterDocumentIndexService } from './services/master-document-index.service';
import { ProjectRegistryService } from './services/project-registry.service';
import { VersionRegisterService } from './services/version-register.service';
import { DocumentRelationshipsService } from './services/document-relationships.service';
import { AuditLogService } from './services/audit-log.service';
import { CreateRepositoryDocumentDto } from './dto/create-repository-document.dto';
import { DocumentMetadata } from './models/repository-document.model';

jest.mock('./services/repository-storage.service');
jest.mock('./services/repository-routing.service');
jest.mock('./services/master-document-index.service');
jest.mock('./services/project-registry.service');
jest.mock('./services/version-register.service');
jest.mock('./services/document-relationships.service');
jest.mock('./services/audit-log.service');

const RFP_STORAGE_PATH =
  'storage/repository/physical-risk/moss/technical-specifications/specification/MOSS-CAT-901-SPEC-001/v1.0/';

const mockRoutingResult = {
  projectId: 'physical-risk-moss',
  projectName: 'MOSS Lean Revenue MVP',
  repositoryProvider: 'local' as const,
  repositoryRoot: 'storage/repository/physical-risk/moss',
  sectionKey: 'technical-specifications',
  sectionDisplayName: 'Technical Specifications',
  destinationPath: RFP_STORAGE_PATH,
  logicalPath: `local://${RFP_STORAGE_PATH}`,
  matchedRuleId: null,
  matchedRuleName: null,
  routingReason: "Resolved via documentType fallback map: 'specification' → 'technical-specifications'",
};

const mockStorageService = {
  writeApprovedDocument: jest.fn(),
  listDocuments: jest.fn(),
  findDocumentById: jest.fn(),
};

const mockRoutingService = {
  resolveRoute: jest.fn(),
};

const MOCK_INDEX_PATH =
  'storage/repository/physical-risk/moss/master-document-index/master-document-index.json';
const MOCK_MD_INDEX_PATH =
  'storage/repository/physical-risk/moss/master-document-index/master-document-index.md';

const mockMasterIndexService = {
  updateIndexForApprovedDocument: jest.fn(),
};

const mockProjectRegistry = {
  findByProjectId: jest.fn(),
};

const MOCK_REGISTER_PATH =
  'storage/repository/physical-risk/moss/version-register/version-register.json';
const MOCK_MD_REGISTER_PATH =
  'storage/repository/physical-risk/moss/version-register/version-register.md';

const mockVersionRegisterService = {
  updateVersionRegisterForApprovedDocument: jest.fn(),
};

const MOCK_RELATIONSHIPS_PATH =
  'storage/repository/physical-risk/moss/document-relationships/document-relationships.json';

const mockDocumentRelationshipsService = {
  updateRelationshipsForApprovedDocument: jest.fn(),
};

const MOCK_AUDIT_LOG_PATH =
  'storage/repository/physical-risk/moss/audit-log/audit-log.json';

const mockAuditLogService = {
  recordEvent: jest.fn(),
};

const MOCK_PROJECT_CONFIG = {
  projectId: 'physical-risk-moss',
  projectName: 'MOSS Lean Revenue MVP',
  clientName: 'Physical Risk Consultancy',
  repositoryProvider: 'local' as const,
  repositoryRoot: 'storage/repository/physical-risk/moss',
  defaultDirectoryTemplateId: 'rfp-001-standard',
  sections: [],
  routingRules: [],
  allowedSources: ['chatgpt'],
  allowedFileTypes: ['md'],
  notionConfig: null,
  createdAt: '2026-07-02T00:00:00.000Z',
  updatedAt: '2026-07-02T00:00:00.000Z',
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
    mockRoutingService.resolveRoute.mockReturnValue(mockRoutingResult);
    mockMasterIndexService.updateIndexForApprovedDocument.mockReturnValue({
      indexPath: MOCK_INDEX_PATH,
      markdownIndexPath: MOCK_MD_INDEX_PATH,
    });
    mockProjectRegistry.findByProjectId.mockReturnValue(MOCK_PROJECT_CONFIG);
    mockVersionRegisterService.updateVersionRegisterForApprovedDocument.mockReturnValue({
      registerPath: MOCK_REGISTER_PATH,
      markdownRegisterPath: MOCK_MD_REGISTER_PATH,
    });
    mockDocumentRelationshipsService.updateRelationshipsForApprovedDocument.mockReturnValue({
      relationshipsPath: MOCK_RELATIONSHIPS_PATH,
      markdownRelationshipsPath: MOCK_RELATIONSHIPS_PATH.replace('.json', '.md'),
      relationshipCount: 0,
    });
    mockAuditLogService.recordEvent.mockReturnValue({ auditLogPath: MOCK_AUDIT_LOG_PATH });
    service = new RepositoryGatewayService(
      mockStorageService as unknown as RepositoryStorageService,
      mockRoutingService as unknown as RepositoryRoutingService,
      mockMasterIndexService as unknown as MasterDocumentIndexService,
      mockProjectRegistry as unknown as ProjectRegistryService,
      mockVersionRegisterService as unknown as VersionRegisterService,
      mockDocumentRelationshipsService as unknown as DocumentRelationshipsService,
      mockAuditLogService as unknown as AuditLogService,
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
        storagePath: RFP_STORAGE_PATH,
        documentPath: RFP_STORAGE_PATH + 'document.md',
        metadataPath: RFP_STORAGE_PATH + 'metadata.json',
      });

      const result = service.create(baseApprovedDto);

      expect(result.document.storagePath).not.toBeNull();
      expect(result.document.storagePath).toContain('technical-specifications');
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

  describe('create — routing-aware submission', () => {
    it('calls routingService.resolveRoute for approved documents', () => {
      mockStorageService.writeApprovedDocument.mockReturnValue({
        documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
        storagePath: RFP_STORAGE_PATH,
        documentPath: RFP_STORAGE_PATH + 'document.md',
        metadataPath: RFP_STORAGE_PATH + 'metadata.json',
      });

      service.create(baseApprovedDto);

      expect(mockRoutingService.resolveRoute).toHaveBeenCalledTimes(1);
    });

    it('does not call routingService for draft documents', () => {
      service.create(baseDraftDto);
      expect(mockRoutingService.resolveRoute).not.toHaveBeenCalled();
    });

    it('does not call routingService for review documents', () => {
      service.create({ ...baseDraftDto, status: 'review' as const });
      expect(mockRoutingService.resolveRoute).not.toHaveBeenCalled();
    });

    it('defaults projectId to physical-risk-moss when not provided', () => {
      mockStorageService.writeApprovedDocument.mockReturnValue({
        documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
        storagePath: RFP_STORAGE_PATH,
        documentPath: RFP_STORAGE_PATH + 'document.md',
        metadataPath: RFP_STORAGE_PATH + 'metadata.json',
      });
      const dto = { ...baseApprovedDto };
      delete (dto as Partial<typeof dto>).projectId;

      service.create(dto);

      expect(mockRoutingService.resolveRoute).toHaveBeenCalledWith(
        expect.objectContaining({ projectId: 'physical-risk-moss' }),
      );
    });

    it('defaults fileType to md when not provided', () => {
      mockStorageService.writeApprovedDocument.mockReturnValue({
        documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
        storagePath: RFP_STORAGE_PATH,
        documentPath: RFP_STORAGE_PATH + 'document.md',
        metadataPath: RFP_STORAGE_PATH + 'metadata.json',
      });
      const dto = { ...baseApprovedDto };
      delete (dto as Partial<typeof dto>).fileType;

      service.create(dto);

      expect(mockRoutingService.resolveRoute).toHaveBeenCalledWith(
        expect.objectContaining({ fileType: 'md' }),
      );
    });

    it('uses RFP-001 routing destination path as storagePath', () => {
      mockStorageService.writeApprovedDocument.mockReturnValue({
        documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
        storagePath: RFP_STORAGE_PATH,
        documentPath: RFP_STORAGE_PATH + 'document.md',
        metadataPath: RFP_STORAGE_PATH + 'metadata.json',
      });

      const result = service.create(baseApprovedDto);

      expect(result.document.storagePath).toBe(RFP_STORAGE_PATH);
    });

    it('specification routes to technical-specifications section', () => {
      mockStorageService.writeApprovedDocument.mockReturnValue({
        documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
        storagePath: RFP_STORAGE_PATH,
        documentPath: RFP_STORAGE_PATH + 'document.md',
        metadataPath: RFP_STORAGE_PATH + 'metadata.json',
      });

      const result = service.create(baseApprovedDto);

      expect((result.document as Record<string, unknown>).sectionKey).toBe('technical-specifications');
      expect((result.document as Record<string, unknown>).sectionDisplayName).toBe('Technical Specifications');
    });

    it('passes routing metadata to storageService.writeApprovedDocument', () => {
      mockStorageService.writeApprovedDocument.mockReturnValue({
        documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
        storagePath: RFP_STORAGE_PATH,
        documentPath: RFP_STORAGE_PATH + 'document.md',
        metadataPath: RFP_STORAGE_PATH + 'metadata.json',
      });

      service.create(baseApprovedDto);

      expect(mockStorageService.writeApprovedDocument).toHaveBeenCalledWith(
        expect.anything(),
        RFP_STORAGE_PATH,
        expect.objectContaining({
          projectId: 'physical-risk-moss',
          sectionKey: 'technical-specifications',
          routingReason: expect.stringContaining('fallback'),
        }),
      );
    });

    it('returns projectId in document response', () => {
      mockStorageService.writeApprovedDocument.mockReturnValue({
        documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
        storagePath: RFP_STORAGE_PATH,
        documentPath: RFP_STORAGE_PATH + 'document.md',
        metadataPath: RFP_STORAGE_PATH + 'metadata.json',
      });

      const result = service.create(baseApprovedDto);

      expect((result.document as Record<string, unknown>).projectId).toBe('physical-risk-moss');
    });

    it('returns repositoryProvider in document response', () => {
      mockStorageService.writeApprovedDocument.mockReturnValue({
        documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
        storagePath: RFP_STORAGE_PATH,
        documentPath: RFP_STORAGE_PATH + 'document.md',
        metadataPath: RFP_STORAGE_PATH + 'metadata.json',
      });

      const result = service.create(baseApprovedDto);

      expect((result.document as Record<string, unknown>).repositoryProvider).toBe('local');
    });

    it('propagates BadRequestException from routingService (disallowed source)', () => {
      mockRoutingService.resolveRoute.mockImplementation(() => {
        throw new BadRequestException('Source platform "unknown" is not allowed');
      });

      expect(() => service.create(baseApprovedDto)).toThrow(BadRequestException);
    });

    it('propagates BadRequestException from routingService (disallowed fileType)', () => {
      mockRoutingService.resolveRoute.mockImplementation(() => {
        throw new BadRequestException('File type "exe" is not allowed');
      });

      const dto = { ...baseApprovedDto, fileType: 'exe' };
      expect(() => service.create(dto)).toThrow(BadRequestException);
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

  describe('create — Master Document Index integration', () => {
    const mockWrite = () =>
      mockStorageService.writeApprovedDocument.mockReturnValue({
        documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
        storagePath: RFP_STORAGE_PATH,
        documentPath: RFP_STORAGE_PATH + 'document.md',
        metadataPath: RFP_STORAGE_PATH + 'metadata.json',
      });

    it('calls masterIndexService.updateIndexForApprovedDocument for approved documents', () => {
      mockWrite();
      service.create(baseApprovedDto);
      expect(mockMasterIndexService.updateIndexForApprovedDocument).toHaveBeenCalledTimes(1);
    });

    it('response includes indexUpdated: true for approved documents', () => {
      mockWrite();
      const result = service.create(baseApprovedDto);
      expect(result.indexUpdated).toBe(true);
    });

    it('response includes masterDocumentIndexPath for approved documents', () => {
      mockWrite();
      const result = service.create(baseApprovedDto);
      expect(result.masterDocumentIndexPath).toBe(MOCK_INDEX_PATH);
    });

    it('masterDocumentIndexPath contains master-document-index.json', () => {
      mockWrite();
      const result = service.create(baseApprovedDto);
      expect(result.masterDocumentIndexPath).toContain('master-document-index.json');
    });

    it('does not call masterIndexService for draft documents', () => {
      service.create(baseDraftDto);
      expect(mockMasterIndexService.updateIndexForApprovedDocument).not.toHaveBeenCalled();
    });

    it('does not call masterIndexService for review documents', () => {
      service.create({ ...baseDraftDto, status: 'review' as const });
      expect(mockMasterIndexService.updateIndexForApprovedDocument).not.toHaveBeenCalled();
    });

    it('indexUpdated is undefined for draft documents', () => {
      const result = service.create(baseDraftDto);
      expect(result.indexUpdated).toBeUndefined();
    });

    it('does not call masterIndexService when storage write throws ConflictException', () => {
      mockStorageService.writeApprovedDocument.mockImplementation(() => {
        throw new ConflictException('Version folder already exists');
      });
      expect(() => service.create(baseApprovedDto)).toThrow(ConflictException);
      expect(mockMasterIndexService.updateIndexForApprovedDocument).not.toHaveBeenCalled();
    });

    it('index update is called only after successful storage write', () => {
      mockWrite();
      service.create(baseApprovedDto);
      const storageCallOrder = mockStorageService.writeApprovedDocument.mock.invocationCallOrder[0];
      const indexCallOrder =
        mockMasterIndexService.updateIndexForApprovedDocument.mock.invocationCallOrder[0];
      expect(indexCallOrder).toBeGreaterThan(storageCallOrder);
    });

    it('passes projectConfig to masterIndexService', () => {
      mockWrite();
      service.create(baseApprovedDto);
      expect(mockMasterIndexService.updateIndexForApprovedDocument).toHaveBeenCalledWith(
        expect.objectContaining({ projectId: 'physical-risk-moss' }),
        expect.anything(),
      );
    });

    it('passes index metadata with sectionKey to masterIndexService', () => {
      mockWrite();
      service.create(baseApprovedDto);
      expect(mockMasterIndexService.updateIndexForApprovedDocument).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          sectionKey: 'technical-specifications',
          documentCode: 'MOSS-CAT-901-SPEC-001',
        }),
      );
    });
  });

  describe('create — Version Register integration', () => {
    const mockWrite = () =>
      mockStorageService.writeApprovedDocument.mockReturnValue({
        documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
        storagePath: RFP_STORAGE_PATH,
        documentPath: RFP_STORAGE_PATH + 'document.md',
        metadataPath: RFP_STORAGE_PATH + 'metadata.json',
      });

    it('calls versionRegisterService.updateVersionRegisterForApprovedDocument for approved documents', () => {
      mockWrite();
      service.create(baseApprovedDto);
      expect(mockVersionRegisterService.updateVersionRegisterForApprovedDocument).toHaveBeenCalledTimes(1);
    });

    it('response includes versionRegisterUpdated: true for approved documents', () => {
      mockWrite();
      const result = service.create(baseApprovedDto);
      expect(result.versionRegisterUpdated).toBe(true);
    });

    it('response includes versionRegisterPath for approved documents', () => {
      mockWrite();
      const result = service.create(baseApprovedDto);
      expect(result.versionRegisterPath).toBe(MOCK_REGISTER_PATH);
    });

    it('versionRegisterPath contains version-register.json', () => {
      mockWrite();
      const result = service.create(baseApprovedDto);
      expect(result.versionRegisterPath).toContain('version-register.json');
    });

    it('does not call versionRegisterService for draft documents', () => {
      service.create(baseDraftDto);
      expect(mockVersionRegisterService.updateVersionRegisterForApprovedDocument).not.toHaveBeenCalled();
    });

    it('does not call versionRegisterService for review documents', () => {
      service.create({ ...baseDraftDto, status: 'review' as const });
      expect(mockVersionRegisterService.updateVersionRegisterForApprovedDocument).not.toHaveBeenCalled();
    });

    it('versionRegisterUpdated is undefined for draft documents', () => {
      const result = service.create(baseDraftDto);
      expect(result.versionRegisterUpdated).toBeUndefined();
    });

    it('does not call versionRegisterService when storage write throws ConflictException', () => {
      mockStorageService.writeApprovedDocument.mockImplementation(() => {
        throw new ConflictException('Version folder already exists');
      });
      expect(() => service.create(baseApprovedDto)).toThrow(ConflictException);
      expect(mockVersionRegisterService.updateVersionRegisterForApprovedDocument).not.toHaveBeenCalled();
    });

    it('does not call versionRegisterService when masterIndexService throws', () => {
      mockWrite();
      mockMasterIndexService.updateIndexForApprovedDocument.mockImplementation(() => {
        throw new Error('Index update failed');
      });
      expect(() => service.create(baseApprovedDto)).toThrow('Index update failed');
      expect(mockVersionRegisterService.updateVersionRegisterForApprovedDocument).not.toHaveBeenCalled();
    });

    it('version register is called only after successful storage and index update', () => {
      mockWrite();
      service.create(baseApprovedDto);
      const storageOrder = mockStorageService.writeApprovedDocument.mock.invocationCallOrder[0];
      const indexOrder = mockMasterIndexService.updateIndexForApprovedDocument.mock.invocationCallOrder[0];
      const registerOrder =
        mockVersionRegisterService.updateVersionRegisterForApprovedDocument.mock.invocationCallOrder[0];
      expect(indexOrder).toBeGreaterThan(storageOrder);
      expect(registerOrder).toBeGreaterThan(indexOrder);
    });

    it('passes projectConfig to versionRegisterService', () => {
      mockWrite();
      service.create(baseApprovedDto);
      expect(mockVersionRegisterService.updateVersionRegisterForApprovedDocument).toHaveBeenCalledWith(
        expect.objectContaining({ projectId: 'physical-risk-moss' }),
        expect.anything(),
      );
    });

    it('passes metadata with sectionKey and documentCode to versionRegisterService', () => {
      mockWrite();
      service.create(baseApprovedDto);
      expect(mockVersionRegisterService.updateVersionRegisterForApprovedDocument).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          sectionKey: 'technical-specifications',
          documentCode: 'MOSS-CAT-901-SPEC-001',
          version: 'v1.0',
        }),
      );
    });
  });

  describe('create — Document Relationships integration', () => {
    const mockWrite = () =>
      mockStorageService.writeApprovedDocument.mockReturnValue({
        documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
        storagePath: RFP_STORAGE_PATH,
        documentPath: RFP_STORAGE_PATH + 'document.md',
        metadataPath: RFP_STORAGE_PATH + 'metadata.json',
      });

    const mockWriteWithRelCount = (count: number) => {
      mockWrite();
      mockDocumentRelationshipsService.updateRelationshipsForApprovedDocument.mockReturnValue({
        relationshipsPath: MOCK_RELATIONSHIPS_PATH,
        markdownRelationshipsPath: MOCK_RELATIONSHIPS_PATH.replace('.json', '.md'),
        relationshipCount: count,
      });
    };

    const dtoWithRelationships: CreateRepositoryDocumentDto = {
      ...baseApprovedDto,
      relationships: [
        {
          targetDocumentCode: 'MOSS-CAT-901-DEC-001',
          targetVersion: 'v1.0',
          relationshipType: 'references',
        },
      ],
    };

    it('calls documentRelationshipsService for approved documents', () => {
      mockWriteWithRelCount(1);
      service.create(dtoWithRelationships);
      expect(mockDocumentRelationshipsService.updateRelationshipsForApprovedDocument).toHaveBeenCalledTimes(1);
    });

    it('response includes relationshipsUpdated: true when relationships provided', () => {
      mockWriteWithRelCount(1);
      const result = service.create(dtoWithRelationships);
      expect(result.relationshipsUpdated).toBe(true);
    });

    it('response includes documentRelationshipsPath for approved documents', () => {
      mockWriteWithRelCount(1);
      const result = service.create(dtoWithRelationships);
      expect(result.documentRelationshipsPath).toBe(MOCK_RELATIONSHIPS_PATH);
    });

    it('response includes relationshipCount', () => {
      mockWriteWithRelCount(1);
      const result = service.create(dtoWithRelationships);
      expect(result.relationshipCount).toBe(1);
    });

    it('relationshipsUpdated is false when no relationships supplied', () => {
      mockWriteWithRelCount(0);
      const result = service.create(baseApprovedDto);
      expect(result.relationshipsUpdated).toBe(false);
    });

    it('relationshipCount is 0 when no relationships supplied', () => {
      mockWriteWithRelCount(0);
      const result = service.create(baseApprovedDto);
      expect(result.relationshipCount).toBe(0);
    });

    it('does not call documentRelationshipsService for draft documents', () => {
      service.create(baseDraftDto);
      expect(mockDocumentRelationshipsService.updateRelationshipsForApprovedDocument).not.toHaveBeenCalled();
    });

    it('does not call documentRelationshipsService for review documents', () => {
      service.create({ ...baseDraftDto, status: 'review' as const });
      expect(mockDocumentRelationshipsService.updateRelationshipsForApprovedDocument).not.toHaveBeenCalled();
    });

    it('relationshipsUpdated is undefined for draft documents', () => {
      const result = service.create(baseDraftDto);
      expect(result.relationshipsUpdated).toBeUndefined();
    });

    it('does not call documentRelationshipsService when storage throws ConflictException', () => {
      mockStorageService.writeApprovedDocument.mockImplementation(() => {
        throw new ConflictException('Version folder already exists');
      });
      expect(() => service.create(dtoWithRelationships)).toThrow(ConflictException);
      expect(mockDocumentRelationshipsService.updateRelationshipsForApprovedDocument).not.toHaveBeenCalled();
    });

    it('does not call documentRelationshipsService when masterIndexService throws', () => {
      mockWrite();
      mockMasterIndexService.updateIndexForApprovedDocument.mockImplementation(() => {
        throw new Error('Index update failed');
      });
      expect(() => service.create(dtoWithRelationships)).toThrow('Index update failed');
      expect(mockDocumentRelationshipsService.updateRelationshipsForApprovedDocument).not.toHaveBeenCalled();
    });

    it('does not call documentRelationshipsService when versionRegisterService throws', () => {
      mockWrite();
      mockVersionRegisterService.updateVersionRegisterForApprovedDocument.mockImplementation(() => {
        throw new Error('Register update failed');
      });
      expect(() => service.create(dtoWithRelationships)).toThrow('Register update failed');
      expect(mockDocumentRelationshipsService.updateRelationshipsForApprovedDocument).not.toHaveBeenCalled();
    });

    it('relationships service is called after storage, index, and version register', () => {
      mockWriteWithRelCount(1);
      service.create(dtoWithRelationships);
      const storageOrder = mockStorageService.writeApprovedDocument.mock.invocationCallOrder[0];
      const indexOrder = mockMasterIndexService.updateIndexForApprovedDocument.mock.invocationCallOrder[0];
      const registerOrder = mockVersionRegisterService.updateVersionRegisterForApprovedDocument.mock.invocationCallOrder[0];
      const relOrder = mockDocumentRelationshipsService.updateRelationshipsForApprovedDocument.mock.invocationCallOrder[0];
      expect(indexOrder).toBeGreaterThan(storageOrder);
      expect(registerOrder).toBeGreaterThan(indexOrder);
      expect(relOrder).toBeGreaterThan(registerOrder);
    });

    it('passes relationships from DTO to documentRelationshipsService', () => {
      mockWriteWithRelCount(1);
      service.create(dtoWithRelationships);
      expect(mockDocumentRelationshipsService.updateRelationshipsForApprovedDocument).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        expect.arrayContaining([
          expect.objectContaining({ targetDocumentCode: 'MOSS-CAT-901-DEC-001', relationshipType: 'references' }),
        ]),
      );
    });

    it('documentRelationshipsPath contains document-relationships.json', () => {
      mockWriteWithRelCount(1);
      const result = service.create(dtoWithRelationships);
      expect(result.documentRelationshipsPath).toContain('document-relationships.json');
    });
  });

  describe('create — Audit Log integration', () => {
    const mockWrite = () =>
      mockStorageService.writeApprovedDocument.mockReturnValue({
        documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
        storagePath: RFP_STORAGE_PATH,
        documentPath: RFP_STORAGE_PATH + 'document.md',
        metadataPath: RFP_STORAGE_PATH + 'metadata.json',
      });

    const getRecordedEventTypes = () =>
      mockAuditLogService.recordEvent.mock.calls.map((c: [unknown, { eventType: string }]) => c[1].eventType);

    it('approved document records document_received', () => {
      mockWrite();
      service.create(baseApprovedDto);
      expect(getRecordedEventTypes()).toContain('document_received');
    });

    it('approved document records metadata_validated', () => {
      mockWrite();
      service.create(baseApprovedDto);
      expect(getRecordedEventTypes()).toContain('metadata_validated');
    });

    it('approved document records route_resolved', () => {
      mockWrite();
      service.create(baseApprovedDto);
      expect(getRecordedEventTypes()).toContain('route_resolved');
    });

    it('approved document records document_stored', () => {
      mockWrite();
      service.create(baseApprovedDto);
      expect(getRecordedEventTypes()).toContain('document_stored');
    });

    it('approved document records master_index_updated', () => {
      mockWrite();
      service.create(baseApprovedDto);
      expect(getRecordedEventTypes()).toContain('master_index_updated');
    });

    it('approved document records version_register_updated', () => {
      mockWrite();
      service.create(baseApprovedDto);
      expect(getRecordedEventTypes()).toContain('version_register_updated');
    });

    it('approved document records relationships_updated', () => {
      mockWrite();
      service.create(baseApprovedDto);
      expect(getRecordedEventTypes()).toContain('relationships_updated');
    });

    it('approved document records submission_completed', () => {
      mockWrite();
      service.create(baseApprovedDto);
      expect(getRecordedEventTypes()).toContain('submission_completed');
    });

    it('response includes auditLogged: true for approved documents', () => {
      mockWrite();
      const result = service.create(baseApprovedDto);
      expect(result.auditLogged).toBe(true);
    });

    it('response includes auditLogPath for approved documents', () => {
      mockWrite();
      const result = service.create(baseApprovedDto);
      expect(result.auditLogPath).toBe(MOCK_AUDIT_LOG_PATH);
    });

    it('draft document records draft_or_review_skipped_storage', () => {
      service.create(baseDraftDto);
      expect(getRecordedEventTypes()).toContain('draft_or_review_skipped_storage');
    });

    it('review document records draft_or_review_skipped_storage', () => {
      service.create({ ...baseDraftDto, status: 'review' as const });
      expect(getRecordedEventTypes()).toContain('draft_or_review_skipped_storage');
    });

    it('draft document records submission_completed', () => {
      service.create(baseDraftDto);
      expect(getRecordedEventTypes()).toContain('submission_completed');
    });

    it('response includes auditLogged: true for draft documents', () => {
      const result = service.create(baseDraftDto);
      expect(result.auditLogged).toBe(true);
    });

    it('validation failure records validation_failed', () => {
      const invalidDto = { ...baseDraftDto, documentTitle: '' };
      try { service.create(invalidDto as CreateRepositoryDocumentDto); } catch { /* expected */ }
      expect(getRecordedEventTypes()).toContain('validation_failed');
    });

    it('validation failure still throws BadRequestException', () => {
      const invalidDto = { ...baseDraftDto, documentTitle: '' };
      expect(() => service.create(invalidDto as CreateRepositoryDocumentDto)).toThrow(BadRequestException);
    });

    it('routing failure records routing_failed', () => {
      mockRoutingService.resolveRoute.mockImplementation(() => { throw new Error('Routing error'); });
      expect(() => service.create(baseApprovedDto)).toThrow('Routing error');
      expect(getRecordedEventTypes()).toContain('routing_failed');
    });

    it('routing failure rethrows original error', () => {
      mockRoutingService.resolveRoute.mockImplementation(() => { throw new Error('Route not found'); });
      expect(() => service.create(baseApprovedDto)).toThrow('Route not found');
    });

    it('duplicate conflict records duplicate_conflict', () => {
      mockStorageService.writeApprovedDocument.mockImplementation(() => {
        throw new ConflictException('Version folder already exists — conflict');
      });
      expect(() => service.create(baseApprovedDto)).toThrow(ConflictException);
      expect(getRecordedEventTypes()).toContain('duplicate_conflict');
    });

    it('storage failure records storage_failed', () => {
      mockStorageService.writeApprovedDocument.mockImplementation(() => {
        throw new Error('Disk write error');
      });
      expect(() => service.create(baseApprovedDto)).toThrow('Disk write error');
      expect(getRecordedEventTypes()).toContain('storage_failed');
    });

    it('storage failure rethrows original error', () => {
      mockStorageService.writeApprovedDocument.mockImplementation(() => {
        throw new Error('Disk write error');
      });
      expect(() => service.create(baseApprovedDto)).toThrow('Disk write error');
    });

    it('master index failure records master_index_failed', () => {
      mockWrite();
      mockMasterIndexService.updateIndexForApprovedDocument.mockImplementation(() => {
        throw new Error('Index failed');
      });
      expect(() => service.create(baseApprovedDto)).toThrow('Index failed');
      expect(getRecordedEventTypes()).toContain('master_index_failed');
    });

    it('master index failure rethrows original error', () => {
      mockWrite();
      mockMasterIndexService.updateIndexForApprovedDocument.mockImplementation(() => {
        throw new Error('Index error');
      });
      expect(() => service.create(baseApprovedDto)).toThrow('Index error');
    });

    it('version register failure records version_register_failed', () => {
      mockWrite();
      mockVersionRegisterService.updateVersionRegisterForApprovedDocument.mockImplementation(() => {
        throw new Error('Register failed');
      });
      expect(() => service.create(baseApprovedDto)).toThrow('Register failed');
      expect(getRecordedEventTypes()).toContain('version_register_failed');
    });

    it('version register failure rethrows original error', () => {
      mockWrite();
      mockVersionRegisterService.updateVersionRegisterForApprovedDocument.mockImplementation(() => {
        throw new Error('Register error');
      });
      expect(() => service.create(baseApprovedDto)).toThrow('Register error');
    });

    it('relationships failure records relationships_failed', () => {
      mockWrite();
      mockDocumentRelationshipsService.updateRelationshipsForApprovedDocument.mockImplementation(() => {
        throw new Error('Relationships failed');
      });
      expect(() => service.create(baseApprovedDto)).toThrow('Relationships failed');
      expect(getRecordedEventTypes()).toContain('relationships_failed');
    });

    it('relationships failure rethrows original error', () => {
      mockWrite();
      mockDocumentRelationshipsService.updateRelationshipsForApprovedDocument.mockImplementation(() => {
        throw new Error('Rel error');
      });
      expect(() => service.create(baseApprovedDto)).toThrow('Rel error');
    });
  });
});
