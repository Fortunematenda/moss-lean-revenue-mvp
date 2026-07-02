import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { RepositoryGatewayModule } from './modules/repository-gateway/repository-gateway.module';
import { AuditModule } from './modules/audit/audit.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    RepositoryGatewayModule,
    AuditModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
