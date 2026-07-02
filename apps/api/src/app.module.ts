import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { RepositoryGatewayModule } from './modules/repository-gateway/repository-gateway.module';
import { AuditModule } from './modules/audit/audit.module';

@Module({
  imports: [RepositoryGatewayModule, AuditModule],
  controllers: [AppController],
})
export class AppModule {}
