import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { RepositoryGatewayService } from './repository-gateway.service';
import { CreateRepositoryDocumentDto } from './dto/create-repository-document.dto';
import { UpdateRepositoryDocumentDto } from './dto/update-repository-document.dto';
import { apiResponse } from '../../shared/api-response';

@Controller('repository-gateway')
export class RepositoryGatewayController {
  constructor(private readonly repositoryGatewayService: RepositoryGatewayService) {}

  @Get('health')
  health() {
    return apiResponse(this.repositoryGatewayService.health());
  }

  @Post('documents')
  create(@Body() dto: CreateRepositoryDocumentDto) {
    const result = this.repositoryGatewayService.create(dto);
    return apiResponse(result, result.message);
  }

  @Get('documents')
  findAll() {
    const result = this.repositoryGatewayService.findAll();
    return apiResponse(result, result.message);
  }

  @Get('documents/:id')
  findOne(@Param('id') id: string) {
    const result = this.repositoryGatewayService.findOne(id);
    return apiResponse(result, result.message);
  }

  @Put('documents/:id')
  update(@Param('id') id: string, @Body() dto: UpdateRepositoryDocumentDto) {
    const result = this.repositoryGatewayService.update(id, dto);
    return apiResponse(result, result.message);
  }
}
