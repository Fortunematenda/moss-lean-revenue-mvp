import { Module } from '@nestjs/common';
import { RepositoryGatewayController } from './repository-gateway.controller';
import { RepositoryGatewayService } from './repository-gateway.service';
import { RepositoryStorageService } from './services/repository-storage.service';
import { ProjectRegistryService } from './services/project-registry.service';

@Module({
  controllers: [RepositoryGatewayController],
  providers: [RepositoryGatewayService, RepositoryStorageService, ProjectRegistryService],
  exports: [RepositoryGatewayService, ProjectRegistryService],
})
export class RepositoryGatewayModule {}
