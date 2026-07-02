import { Module } from '@nestjs/common';
import { RepositoryGatewayController } from './repository-gateway.controller';
import { RepositoryGatewayService } from './repository-gateway.service';
import { RepositoryStorageService } from './services/repository-storage.service';
import { ProjectRegistryService } from './services/project-registry.service';
import { RepositoryRoutingService } from './services/repository-routing.service';
import { MasterDocumentIndexService } from './services/master-document-index.service';
import { VersionRegisterService } from './services/version-register.service';
import { DocumentRelationshipsService } from './services/document-relationships.service';
import { AuditLogService } from './services/audit-log.service';
import { ProjectRegistryValidationService } from './services/project-registry-validation.service';

@Module({
  controllers: [RepositoryGatewayController],
  providers: [RepositoryGatewayService, RepositoryStorageService, ProjectRegistryService, RepositoryRoutingService, MasterDocumentIndexService, VersionRegisterService, DocumentRelationshipsService, AuditLogService, ProjectRegistryValidationService],
  exports: [RepositoryGatewayService, ProjectRegistryService, RepositoryRoutingService, MasterDocumentIndexService, VersionRegisterService, DocumentRelationshipsService, AuditLogService, ProjectRegistryValidationService],
})
export class RepositoryGatewayModule {}
