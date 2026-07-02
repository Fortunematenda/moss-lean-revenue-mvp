import { Module } from '@nestjs/common';
import { RepositoryGatewayController } from './repository-gateway.controller';
import { RepositoryGatewayService } from './repository-gateway.service';
import { RepositoryStorageService } from './services/repository-storage.service';

@Module({
  controllers: [RepositoryGatewayController],
  providers: [RepositoryGatewayService, RepositoryStorageService],
  exports: [RepositoryGatewayService],
})
export class RepositoryGatewayModule {}
