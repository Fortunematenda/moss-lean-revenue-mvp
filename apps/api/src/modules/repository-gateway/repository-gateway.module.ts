import { Module } from '@nestjs/common';
import { RepositoryGatewayController } from './repository-gateway.controller';
import { RepositoryGatewayService } from './repository-gateway.service';
import { RepositoryStorageService } from './services/repository-storage.service';
import { ProjectRegistryService } from './services/project-registry.service';
import { RepositoryRoutingService } from './services/repository-routing.service';

@Module({
  controllers: [RepositoryGatewayController],
  providers: [RepositoryGatewayService, RepositoryStorageService, ProjectRegistryService, RepositoryRoutingService],
  exports: [RepositoryGatewayService, ProjectRegistryService, RepositoryRoutingService],
})
export class RepositoryGatewayModule {}
