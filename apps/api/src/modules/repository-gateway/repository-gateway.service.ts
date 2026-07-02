import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateRepositoryDocumentDto } from './dto/create-repository-document.dto';
import { UpdateRepositoryDocumentDto } from './dto/update-repository-document.dto';
import { DocumentMetadata, RepositoryDocument } from './models/repository-document.model';
import { validateCreateDocument } from './validators/repository-document.validator';
import { RepositoryStorageService } from './services/repository-storage.service';
import { DocumentFilterDto } from './dto/document-filter.dto';
import { RepositoryRoutingService } from './services/repository-routing.service';
import { RepositoryRouteResult } from './models/repository-routing.model';
import { DEFAULT_PROJECT_ID } from './services/project-registry.service';
import { MasterDocumentIndexService } from './services/master-document-index.service';
import { ProjectRegistryService } from './services/project-registry.service';
import { VersionRegisterService } from './services/version-register.service';
import { DocumentRelationshipsService } from './services/document-relationships.service';

@Injectable()
export class RepositoryGatewayService {
  constructor(
    private readonly storageService: RepositoryStorageService,
    private readonly routingService: RepositoryRoutingService,
    private readonly masterIndexService: MasterDocumentIndexService,
    private readonly projectRegistry: ProjectRegistryService,
    private readonly versionRegisterService: VersionRegisterService,
    private readonly documentRelationshipsService: DocumentRelationshipsService,
  ) {}

  create(dto: CreateRepositoryDocumentDto): {
    message: string;
    document: Partial<RepositoryDocument> & { documentId?: string };
    storedFiles?: { documentPath: string; metadataPath: string };
    indexUpdated?: boolean;
    masterDocumentIndexPath?: string;
    versionRegisterUpdated?: boolean;
    versionRegisterPath?: string;
    relationshipsUpdated?: boolean;
    documentRelationshipsPath?: string;
    relationshipCount?: number;
  } {
    const validation = validateCreateDocument(dto);

    if (!validation.valid) {
      throw new BadRequestException({
        message: 'Validation failed — document not created',
        errors: validation.errors,
      });
    }

    const isApproved = dto.status === 'approved';

    let storedFiles: { documentPath: string; metadataPath: string } | undefined;
    let documentId: string | undefined;
    let resolvedStoragePath: string | null = null;
    let routingResult: RepositoryRouteResult | null = null;
    let indexUpdated = false;
    let masterDocumentIndexPath: string | undefined;
    let versionRegisterUpdated = false;
    let versionRegisterPath: string | undefined;
    let relationshipsUpdated = false;
    let documentRelationshipsPath: string | undefined;
    let relationshipCount = 0;

    if (isApproved) {
      const projectId = dto.projectId ?? DEFAULT_PROJECT_ID;
      const fileType = dto.fileType ?? 'md';

      routingResult = this.routingService.resolveRoute({
        projectId,
        sourcePlatform: dto.sourcePlatform,
        fileType,
        documentType: dto.documentType,
        documentCode: dto.documentCode,
        version: dto.version,
        title: dto.documentTitle,
      });

      resolvedStoragePath = routingResult.destinationPath;

      const routingMetadata = {
        projectId: routingResult.projectId,
        fileType,
        repositoryProvider: routingResult.repositoryProvider,
        repositoryRoot: routingResult.repositoryRoot,
        sectionKey: routingResult.sectionKey,
        sectionDisplayName: routingResult.sectionDisplayName,
        routingReason: routingResult.routingReason,
        matchedRuleId: routingResult.matchedRuleId,
        matchedRuleName: routingResult.matchedRuleName,
      };

      const writeResult = this.storageService.writeApprovedDocument(
        dto,
        resolvedStoragePath,
        routingMetadata,
      );
      documentId = writeResult.documentId;
      storedFiles = {
        documentPath: writeResult.documentPath,
        metadataPath: writeResult.metadataPath,
      };

      const projectConfig = this.projectRegistry.findByProjectId(projectId);
      const indexMetadata: Record<string, unknown> = {
        documentId,
        documentCode: dto.documentCode,
        documentTitle: dto.documentTitle,
        documentType: dto.documentType,
        version: dto.version,
        status: dto.status,
        projectId: routingResult.projectId,
        fileType,
        sourcePlatform: dto.sourcePlatform,
        sectionKey: routingResult.sectionKey,
        sectionDisplayName: routingResult.sectionDisplayName,
        storagePath: resolvedStoragePath,
        repositoryProvider: routingResult.repositoryProvider,
        routingReason: routingResult.routingReason,
        tags: dto.tags,
        summary: dto.summary,
        createdBy: dto.createdBy,
        approvedBy: dto.approvedBy ?? null,
        dateCreated: dto.dateCreated,
        dateApproved: dto.dateApproved ?? null,
      };

      const indexResult = this.masterIndexService.updateIndexForApprovedDocument(
        projectConfig,
        indexMetadata,
      );
      indexUpdated = true;
      masterDocumentIndexPath = indexResult.indexPath;

      const registerResult = this.versionRegisterService.updateVersionRegisterForApprovedDocument(
        projectConfig,
        indexMetadata,
      );
      versionRegisterUpdated = true;
      versionRegisterPath = registerResult.registerPath;

      const relResult = this.documentRelationshipsService.updateRelationshipsForApprovedDocument(
        projectConfig,
        indexMetadata,
        dto.relationships,
      );
      relationshipCount = relResult.relationshipCount;
      relationshipsUpdated = relationshipCount > 0;
      documentRelationshipsPath = relResult.relationshipsPath;
    }

    const document = {
      id: documentId ?? 'draft-placeholder',
      documentId,
      ...dto,
      projectId: routingResult?.projectId ?? dto.projectId ?? DEFAULT_PROJECT_ID,
      fileType: routingResult ? (dto.fileType ?? 'md') : (dto.fileType ?? null),
      sectionKey: routingResult?.sectionKey ?? null,
      sectionDisplayName: routingResult?.sectionDisplayName ?? null,
      repositoryProvider: routingResult?.repositoryProvider ?? null,
      routingReason: routingResult?.routingReason ?? null,
      storagePath: resolvedStoragePath,
      content: dto.documentContent ?? dto.content ?? null,
      approvedBy: dto.approvedBy ?? null,
      dateApproved: dto.dateApproved ?? null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const message = isApproved
      ? `Document approved and written to local repository at: ${resolvedStoragePath}`
      : `Document submitted with status "${dto.status}" — document remains outside the official repository until approved.`;

    return {
      message,
      document,
      storedFiles,
      indexUpdated: indexUpdated || undefined,
      masterDocumentIndexPath,
      versionRegisterUpdated: versionRegisterUpdated || undefined,
      versionRegisterPath,
      relationshipsUpdated: isApproved ? relationshipsUpdated : undefined,
      documentRelationshipsPath: isApproved ? documentRelationshipsPath : undefined,
      relationshipCount: isApproved ? relationshipCount : undefined,
    };
  }

  findAll(filters?: DocumentFilterDto): { message: string; documents: DocumentMetadata[]; total: number } {
    const documents = this.storageService.listDocuments(filters);
    return {
      message: `Found ${documents.length} document(s) in the repository`,
      documents,
      total: documents.length,
    };
  }

  findOne(id: string, includeContent = false): { message: string; document: DocumentMetadata } {
    const document = this.storageService.findDocumentById(id, includeContent);
    return {
      message: `Document retrieved: ${id}`,
      document,
    };
  }

  update(
    id: string,
    dto: UpdateRepositoryDocumentDto,
  ): { message: string; id: string; updates: UpdateRepositoryDocumentDto } {
    return {
      message: `Document update for id ${id} pending implementation`,
      id,
      updates: dto,
    };
  }

  health(): { status: string; module: string } {
    return {
      status: 'ok',
      module: 'RepositoryGateway',
    };
  }
}
