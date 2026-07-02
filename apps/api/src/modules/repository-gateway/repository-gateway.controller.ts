import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { RepositoryGatewayService } from './repository-gateway.service';
import { ProjectRegistryValidationService } from './services/project-registry-validation.service';
import { CreateRepositoryDocumentDto } from './dto/create-repository-document.dto';
import { UpdateRepositoryDocumentDto } from './dto/update-repository-document.dto';
import { DocumentFilterDto } from './dto/document-filter.dto';
import { apiResponse } from '../../shared/api-response';

@Controller('repository-gateway')
export class RepositoryGatewayController {
  constructor(
    private readonly repositoryGatewayService: RepositoryGatewayService,
    private readonly validationService: ProjectRegistryValidationService,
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
