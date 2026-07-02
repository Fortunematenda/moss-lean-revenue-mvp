import { Body, Controller, Get, NotFoundException, Param, Post, Put, Query } from '@nestjs/common';
import { RepositoryGatewayService } from './repository-gateway.service';
import { ProjectRegistryService } from './services/project-registry.service';
import { ProjectRegistryValidationService } from './services/project-registry-validation.service';
import { MasterDocumentIndexService } from './services/master-document-index.service';
import { VersionRegisterService } from './services/version-register.service';
import { DocumentRelationshipsService } from './services/document-relationships.service';
import { AuditLogService } from './services/audit-log.service';
import { CreateRepositoryDocumentDto } from './dto/create-repository-document.dto';
import { UpdateRepositoryDocumentDto } from './dto/update-repository-document.dto';
import { DocumentFilterDto } from './dto/document-filter.dto';
import { apiResponse } from '../../shared/api-response';

@Controller('repository-gateway')
export class RepositoryGatewayController {
  constructor(
    private readonly repositoryGatewayService: RepositoryGatewayService,
    private readonly projectRegistryService: ProjectRegistryService,
    private readonly validationService: ProjectRegistryValidationService,
    private readonly masterIndexService: MasterDocumentIndexService,
    private readonly versionRegisterService: VersionRegisterService,
    private readonly documentRelationshipsService: DocumentRelationshipsService,
    private readonly auditLogService: AuditLogService,
  ) {}

  @Get('health')
  health() {
    return apiResponse(this.repositoryGatewayService.health());
  }

  @Get('governance/registry-validation')
  validateRegistry() {
    const result = this.validationService.validateRegistry();
    return apiResponse(result, result.valid ? 'Registry validation passed' : 'Registry validation found issues');
  }

  @Get('governance/projects')
  getAllProjects() {
    const projects = this.projectRegistryService.getAllProjects();
    return apiResponse(
      { projects, projectCount: projects.length },
      `Found ${projects.length} project(s) in registry`,
    );
  }

  @Get('governance/projects/:projectId')
  getProject(@Param('projectId') projectId: string) {
    const projects = this.projectRegistryService.getAllProjects();
    const project = projects.find((p) => p.projectId === projectId);
    if (!project) {
      throw new NotFoundException({
        message: `Project not found: ${projectId}`,
        error: 'PROJECT_NOT_FOUND',
      });
    }
    return apiResponse({ project }, `Project found: ${projectId}`);
  }

  @Get('governance/projects/:projectId/master-document-index')
  getMasterDocumentIndex(@Param('projectId') projectId: string) {
    const project = this.resolveProject(projectId);
    const index = this.masterIndexService.getIndex(project);
    const path = this.masterIndexService.getIndexPath(project);
    return apiResponse(
      { index, path },
      `Master Document Index for project: ${projectId}`,
    );
  }

  @Get('governance/projects/:projectId/version-register')
  getVersionRegister(@Param('projectId') projectId: string) {
    const project = this.resolveProject(projectId);
    const register = this.versionRegisterService.getRegister(project);
    const path = this.versionRegisterService.getRegisterPath(project);
    return apiResponse(
      { register, path },
      `Version Register for project: ${projectId}`,
    );
  }

  @Get('governance/projects/:projectId/document-relationships')
  getDocumentRelationships(
    @Param('projectId') projectId: string,
    @Query('sourceDocumentCode') sourceDocumentCode?: string,
    @Query('targetDocumentCode') targetDocumentCode?: string,
    @Query('relationshipType') relationshipType?: string,
  ) {
    const project = this.resolveProject(projectId);
    const register = this.documentRelationshipsService.getRelationships(project);
    const path = this.documentRelationshipsService.getRelationshipsPath(project);

    let relationships = register.relationships;
    if (sourceDocumentCode) {
      relationships = relationships.filter((r) => r.sourceDocumentCode === sourceDocumentCode);
    }
    if (targetDocumentCode) {
      relationships = relationships.filter((r) => r.targetDocumentCode === targetDocumentCode);
    }
    if (relationshipType) {
      relationships = relationships.filter((r) => r.relationshipType === relationshipType);
    }

    return apiResponse(
      { register: { ...register, relationships }, path, totalRelationships: relationships.length },
      `Document Relationships for project: ${projectId}`,
    );
  }

  @Get('governance/projects/:projectId/audit-log')
  getAuditLog(
    @Param('projectId') projectId: string,
    @Query('eventType') eventType?: string,
    @Query('eventStatus') eventStatus?: string,
    @Query('documentCode') documentCode?: string,
  ) {
    const project = this.resolveProject(projectId);
    const auditLog = this.auditLogService.getAuditLog(project);
    const path = this.auditLogService.getAuditLogPath(project);

    let events = auditLog.events;
    if (eventType) {
      events = events.filter((e) => e.eventType === eventType);
    }
    if (eventStatus) {
      events = events.filter((e) => e.eventStatus === eventStatus);
    }
    if (documentCode) {
      events = events.filter((e) => e.documentCode === documentCode);
    }

    return apiResponse(
      { auditLog: { ...auditLog, events }, path, totalEvents: events.length },
      `Audit Log for project: ${projectId}`,
    );
  }

  private resolveProject(projectId: string) {
    const projects = this.projectRegistryService.getAllProjects();
    const project = projects.find((p) => p.projectId === projectId);
    if (!project) {
      throw new NotFoundException({
        message: `Project not found: ${projectId}`,
        error: 'PROJECT_NOT_FOUND',
      });
    }
    return project;
  }

  @Post('documents')
  create(@Body() dto: CreateRepositoryDocumentDto) {
    const result = this.repositoryGatewayService.create(dto);
    return apiResponse(result, result.message);
  }

  @Get('documents')
  findAll(@Query() filters: DocumentFilterDto) {
    const result = this.repositoryGatewayService.findAll(filters);
    return apiResponse(result, result.message);
  }

  @Get('documents/:id')
  findOne(
    @Param('id') id: string,
    @Query('includeContent') includeContent?: string,
  ) {
    const result = this.repositoryGatewayService.findOne(id, includeContent === 'true');
    return apiResponse(result, result.message);
  }

  @Put('documents/:id')
  update(@Param('id') id: string, @Body() dto: UpdateRepositoryDocumentDto) {
    const result = this.repositoryGatewayService.update(id, dto);
    return apiResponse(result, result.message);
  }
}
