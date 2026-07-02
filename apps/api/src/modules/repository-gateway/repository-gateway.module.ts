import { Module } from '@nestjs/common';
import { RepositoryGatewayController } from './repository-gateway.controller';
import { RepositoryGatewayService } from './repository-gateway.service';

@Module({
  controllers: [RepositoryGatewayController],
  providers: [RepositoryGatewayService],
  exports: [RepositoryGatewayService],
})
export class RepositoryGatewayModule {}
