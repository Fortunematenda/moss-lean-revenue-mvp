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
import { AuditLogService } from './services/audit-log.service';

@Injectable()
export class RepositoryGatewayService {
  constructor(
    private readonly storageService: RepositoryStorageService,
    private readonly routingService: RepositoryRoutingService,
    private readonly masterIndexService: MasterDocumentIndexService,
    private readonly projectRegistry: ProjectRegistryService,
    private readonly versionRegisterService: VersionRegisterService,
    private readonly documentRelationshipsService: DocumentRelationshipsService,
    private readonly auditLogService: AuditLogService,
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
    auditLogged?: boolean;
    auditLogPath?: string;
  } {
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
    let auditLogPath: string | undefined;

    const projectIdForAudit = dto.projectId ?? DEFAULT_PROJECT_ID;
    const projectConfigForAudit = isApproved
      ? null
      : (() => {
          try { return this.projectRegistry.findByProjectId(projectIdForAudit); } catch { return null; }
        })();

    const getAuditConfig = () =>
      projectConfigForAudit ?? this.projectRegistry.findByProjectId(projectIdForAudit);

    const auditCommon = {
      projectId: projectIdForAudit,
      documentCode: dto.documentCode ?? null,
      documentTitle: dto.documentTitle ?? null,
      documentType: dto.documentType ?? null,
      version: dto.version ?? null,
      sourcePlatform: dto.sourcePlatform ?? null,
      fileType: dto.fileType ?? 'md',
      actor: dto.createdBy ?? null,
    };

    const validation = validateCreateDocument(dto);

    if (!validation.valid) {
      try {
        const auditCfg = getAuditConfig();
        const r = this.auditLogService.recordEvent(auditCfg, {
          ...auditCommon,
          eventType: 'validation_failed',
          eventStatus: 'failed',
          message: `Validation failed: ${validation.errors.join('; ')}`,
          details: JSON.stringify(validation.errors),
        });
        auditLogPath = r.auditLogPath;
      } catch {
        // audit failure must not suppress the original error
      }
      throw new BadRequestException({
        message: 'Validation failed — document not created',
        errors: validation.errors,
      });
    }

    try {
      auditLogPath = this.auditLogService.recordEvent(getAuditConfig(), {
        ...auditCommon,
        eventType: 'document_received',
        eventStatus: 'success',
        message: `Document received: ${dto.documentCode} ${dto.version} (status: ${dto.status})`,
      }).auditLogPath;
    } catch (auditErr) {
      throw new Error(`Audit log failure on document_received: ${String(auditErr)}`);
    }

    try {
      auditLogPath = this.auditLogService.recordEvent(getAuditConfig(), {
        ...auditCommon,
        eventType: 'metadata_validated',
        eventStatus: 'success',
        message: `Metadata validated for ${dto.documentCode} ${dto.version}`,
      }).auditLogPath;
    } catch (auditErr) {
      throw new Error(`Audit log failure on metadata_validated: ${String(auditErr)}`);
    }

    if (!isApproved) {
      try {
        auditLogPath = this.auditLogService.recordEvent(getAuditConfig(), {
          ...auditCommon,
          eventType: 'draft_or_review_skipped_storage',
          eventStatus: 'skipped',
          message: `Document status is "${dto.status}" — storage skipped`,
        }).auditLogPath;
        auditLogPath = this.auditLogService.recordEvent(getAuditConfig(), {
          ...auditCommon,
          eventType: 'submission_completed',
          eventStatus: 'success',
          message: `Submission completed for ${dto.documentCode} ${dto.version} (status: ${dto.status})`,
        }).auditLogPath;
      } catch (auditErr) {
        throw new Error(`Audit log failure: ${String(auditErr)}`);
      }
    }

    if (isApproved) {
      const projectId = dto.projectId ?? DEFAULT_PROJECT_ID;
      const fileType = dto.fileType ?? 'md';

      try {
        routingResult = this.routingService.resolveRoute({
          projectId,
          sourcePlatform: dto.sourcePlatform,
          fileType,
          documentType: dto.documentType,
          documentCode: dto.documentCode,
          version: dto.version,
          title: dto.documentTitle,
        });
      } catch (routingErr) {
        try {
          auditLogPath = this.auditLogService.recordEvent(getAuditConfig(), {
            ...auditCommon,
            eventType: 'routing_failed',
            eventStatus: 'failed',
            message: `Routing failed for ${dto.documentCode}: ${String(routingErr)}`,
            details: String(routingErr),
          }).auditLogPath;
        } catch { /* audit failure must not suppress original */ }
        throw routingErr;
      }

      try {
        auditLogPath = this.auditLogService.recordEvent(getAuditConfig(), {
          ...auditCommon,
          sectionKey: routingResult.sectionKey,
          sectionDisplayName: routingResult.sectionDisplayName,
          storagePath: routingResult.destinationPath,
          eventType: 'route_resolved',
          eventStatus: 'success',
          message: `Route resolved: ${routingResult.sectionKey} — ${routingResult.routingReason}`,
        }).auditLogPath;
      } catch (auditErr) {
        throw new Error(`Audit log failure on route_resolved: ${String(auditErr)}`);
      }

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

      let writeResult: ReturnType<typeof this.storageService.writeApprovedDocument>;
      try {
        writeResult = this.storageService.writeApprovedDocument(
          dto,
          resolvedStoragePath,
          routingMetadata,
        );
      } catch (storageErr: unknown) {
        const isConflict =
          storageErr instanceof Error && storageErr.message?.toLowerCase().includes('conflict');
        const eventType = isConflict ? 'duplicate_conflict' : 'storage_failed';
        try {
          auditLogPath = this.auditLogService.recordEvent(getAuditConfig(), {
            ...auditCommon,
            sectionKey: routingResult.sectionKey,
            storagePath: resolvedStoragePath,
            eventType,
            eventStatus: 'failed',
            message: `Storage ${isConflict ? 'conflict' : 'failed'} for ${dto.documentCode} ${dto.version}: ${String(storageErr)}`,
            details: String(storageErr),
          }).auditLogPath;
        } catch { /* audit failure must not suppress original */ }
        throw storageErr;
      }

      documentId = writeResult.documentId;
      storedFiles = {
        documentPath: writeResult.documentPath,
        metadataPath: writeResult.metadataPath,
      };

      try {
        auditLogPath = this.auditLogService.recordEvent(getAuditConfig(), {
          ...auditCommon,
          documentId,
          sectionKey: routingResult.sectionKey,
          sectionDisplayName: routingResult.sectionDisplayName,
          storagePath: resolvedStoragePath,
          eventType: 'document_stored',
          eventStatus: 'success',
          message: `Document stored: ${documentId} at ${resolvedStoragePath}`,
        }).auditLogPath;
      } catch (auditErr) {
        throw new Error(`Audit log failure on document_stored: ${String(auditErr)}`);
      }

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

      try {
        const indexResult = this.masterIndexService.updateIndexForApprovedDocument(
          projectConfig,
          indexMetadata,
        );
        indexUpdated = true;
        masterDocumentIndexPath = indexResult.indexPath;
      } catch (indexErr) {
        try {
          auditLogPath = this.auditLogService.recordEvent(projectConfig, {
            ...auditCommon,
            documentId,
            sectionKey: routingResult.sectionKey,
            storagePath: resolvedStoragePath,
            eventType: 'master_index_failed',
            eventStatus: 'failed',
            message: `Master Document Index update failed: ${String(indexErr)}`,
            details: String(indexErr),
          }).auditLogPath;
        } catch { /* audit failure must not suppress original */ }
        throw indexErr;
      }

      try {
        auditLogPath = this.auditLogService.recordEvent(projectConfig, {
          ...auditCommon,
          documentId,
          sectionKey: routingResult.sectionKey,
          storagePath: resolvedStoragePath,
          eventType: 'master_index_updated',
          eventStatus: 'success',
          message: `Master Document Index updated for ${documentId}`,
        }).auditLogPath;
      } catch (auditErr) {
        throw new Error(`Audit log failure on master_index_updated: ${String(auditErr)}`);
      }

      try {
        const registerResult = this.versionRegisterService.updateVersionRegisterForApprovedDocument(
          projectConfig,
          indexMetadata,
        );
        versionRegisterUpdated = true;
        versionRegisterPath = registerResult.registerPath;
      } catch (regErr) {
        try {
          auditLogPath = this.auditLogService.recordEvent(projectConfig, {
            ...auditCommon,
            documentId,
            sectionKey: routingResult.sectionKey,
            storagePath: resolvedStoragePath,
            eventType: 'version_register_failed',
            eventStatus: 'failed',
            message: `Version Register update failed: ${String(regErr)}`,
            details: String(regErr),
          }).auditLogPath;
        } catch { /* audit failure must not suppress original */ }
        throw regErr;
      }

      try {
        auditLogPath = this.auditLogService.recordEvent(projectConfig, {
          ...auditCommon,
          documentId,
          sectionKey: routingResult.sectionKey,
          storagePath: resolvedStoragePath,
          eventType: 'version_register_updated',
          eventStatus: 'success',
          message: `Version Register updated for ${documentId}`,
        }).auditLogPath;
      } catch (auditErr) {
        throw new Error(`Audit log failure on version_register_updated: ${String(auditErr)}`);
      }

      try {
        const relResult = this.documentRelationshipsService.updateRelationshipsForApprovedDocument(
          projectConfig,
          indexMetadata,
          dto.relationships,
        );
        relationshipCount = relResult.relationshipCount;
        relationshipsUpdated = relationshipCount > 0;
        documentRelationshipsPath = relResult.relationshipsPath;
      } catch (relErr) {
        try {
          auditLogPath = this.auditLogService.recordEvent(projectConfig, {
            ...auditCommon,
            documentId,
            sectionKey: routingResult.sectionKey,
            storagePath: resolvedStoragePath,
            eventType: 'relationships_failed',
            eventStatus: 'failed',
            message: `Document Relationships update failed: ${String(relErr)}`,
            details: String(relErr),
          }).auditLogPath;
        } catch { /* audit failure must not suppress original */ }
        throw relErr;
      }

      try {
        auditLogPath = this.auditLogService.recordEvent(projectConfig, {
          ...auditCommon,
          documentId,
          sectionKey: routingResult.sectionKey,
          storagePath: resolvedStoragePath,
          eventType: 'relationships_updated',
          eventStatus: relationshipsUpdated ? 'success' : 'skipped',
          message: relationshipsUpdated
            ? `Document Relationships updated: ${relationshipCount} relationship(s) for ${documentId}`
            : `No relationships supplied for ${documentId} — skipped`,
        }).auditLogPath;
      } catch (auditErr) {
        throw new Error(`Audit log failure on relationships_updated: ${String(auditErr)}`);
      }

      try {
        auditLogPath = this.auditLogService.recordEvent(projectConfig, {
          ...auditCommon,
          documentId,
          sectionKey: routingResult.sectionKey,
          storagePath: resolvedStoragePath,
          eventType: 'submission_completed',
          eventStatus: 'success',
          message: `Submission completed: ${documentId} stored at ${resolvedStoragePath}`,
        }).auditLogPath;
      } catch (auditErr) {
        throw new Error(`Audit log failure on submission_completed: ${String(auditErr)}`);
      }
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
      auditLogged: auditLogPath ? true : undefined,
      auditLogPath,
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
