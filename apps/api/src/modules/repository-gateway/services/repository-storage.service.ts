import { ConflictException, Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { CreateRepositoryDocumentDto } from '../dto/create-repository-document.dto';

export interface StorageWriteResult {
  storagePath: string;
  documentPath: string;
  metadataPath: string;
}

@Injectable()
export class RepositoryStorageService {
  private readonly logger = new Logger(RepositoryStorageService.name);

  writeApprovedDocument(
    dto: CreateRepositoryDocumentDto,
    storagePath: string,
  ): StorageWriteResult {
    const absoluteFolderPath = path.resolve(process.cwd(), storagePath);

    if (fs.existsSync(absoluteFolderPath)) {
      throw new ConflictException({
        message: `Version conflict — folder already exists for this approved version`,
        storagePath,
        hint: `Increment the version (e.g. v1.1) to create a new approved entry`,
      });
    }

    this.logger.log(`Creating storage folder: ${absoluteFolderPath}`);
    fs.mkdirSync(absoluteFolderPath, { recursive: true });

    const documentPath = path.join(absoluteFolderPath, 'document.md');
    const metadataPath = path.join(absoluteFolderPath, 'metadata.json');

    const markdownContent = this.buildMarkdown(dto, storagePath);
    const metadataContent = this.buildMetadata(dto, storagePath);

    fs.writeFileSync(documentPath, markdownContent, 'utf-8');
    fs.writeFileSync(metadataPath, JSON.stringify(metadataContent, null, 2), 'utf-8');

    this.logger.log(`Written document.md and metadata.json to: ${absoluteFolderPath}`);

    return {
      storagePath,
      documentPath: path.join(storagePath, 'document.md'),
      metadataPath: path.join(storagePath, 'metadata.json'),
    };
  }

  private buildMarkdown(dto: CreateRepositoryDocumentDto, storagePath: string): string {
    return [
      `# ${dto.documentTitle}`,
      ``,
      `**Document Code:** ${dto.documentCode}`,
      `**Version:** ${dto.version}`,
      `**Status:** ${dto.status}`,
      `**Project:** ${dto.projectName}`,
      `**Client:** ${dto.clientName}`,
      `**Module:** ${dto.moduleName} (${dto.moduleCode})`,
      `**Sub-Module:** ${dto.subModuleName} (${dto.subModuleCode})`,
      `**Chapter:** ${dto.chapterName} (${dto.chapterCode})`,
      `**Document Type:** ${dto.documentType}`,
      `**Source Platform:** ${dto.sourcePlatform}`,
      `**Created By:** ${dto.createdBy}`,
      `**Approved By:** ${dto.approvedBy}`,
      `**Date Created:** ${dto.dateCreated}`,
      `**Date Approved:** ${dto.dateApproved}`,
      `**Tags:** ${dto.tags.join(', ')}`,
      `**Storage Path:** ${storagePath}`,
      ``,
      `## Summary`,
      ``,
      dto.summary,
      ``,
      `## Content`,
      ``,
      dto.documentContent ?? '',
    ].join('\n');
  }

  private buildMetadata(
    dto: CreateRepositoryDocumentDto,
    storagePath: string,
  ): Record<string, unknown> {
    return {
      documentTitle: dto.documentTitle,
      documentCode: dto.documentCode,
      projectName: dto.projectName,
      clientName: dto.clientName,
      moduleCode: dto.moduleCode,
      moduleName: dto.moduleName,
      subModuleCode: dto.subModuleCode,
      subModuleName: dto.subModuleName,
      chapterCode: dto.chapterCode,
      chapterName: dto.chapterName,
      documentType: dto.documentType,
      version: dto.version,
      status: dto.status,
      sourcePlatform: dto.sourcePlatform,
      createdBy: dto.createdBy,
      approvedBy: dto.approvedBy ?? null,
      dateCreated: dto.dateCreated,
      dateApproved: dto.dateApproved ?? null,
      tags: dto.tags,
      summary: dto.summary,
      storagePath,
      createdAt: new Date().toISOString(),
    };
  }
}
