import { ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { CreateRepositoryDocumentDto } from '../dto/create-repository-document.dto';
import { DocumentFilterDto } from '../dto/document-filter.dto';
import { DocumentMetadata, generateDocumentId } from '../models/repository-document.model';

export interface StorageWriteResult {
  documentId: string;
  storagePath: string;
  documentPath: string;
  metadataPath: string;
}

export interface RoutingMetadata {
  projectId: string;
  fileType: string;
  repositoryProvider: string;
  repositoryRoot: string;
  sectionKey: string;
  sectionDisplayName: string;
  routingReason: string;
  matchedRuleId: string | null;
  matchedRuleName: string | null;
}

function resolveRepositoryRoot(): string {
  if (process.env.REPOSITORY_STORAGE_ROOT) {
    const root = process.env.REPOSITORY_STORAGE_ROOT;
    // Absolute path — use directly
    if (path.isAbsolute(root)) {
      return root;
    }
    // Relative path — resolve from monorepo root (apps/api cwd -> ../../)
    return path.resolve(process.cwd(), '../../', root);
  }
  // Default: monorepo root storage/repository
  return path.resolve(process.cwd(), '../../', 'storage/repository');
}

@Injectable()
export class RepositoryStorageService {
  private readonly logger = new Logger(RepositoryStorageService.name);

  writeApprovedDocument(
    dto: CreateRepositoryDocumentDto,
    storagePath: string,
    routing?: RoutingMetadata,
  ): StorageWriteResult {
    // storagePath is the logical path: storage/repository/physical-risk/...
    // Strip the leading "storage/repository/" to get the sub-path under the repo root
    const LOGICAL_PREFIX = 'storage/repository/';
    const subPath = storagePath.startsWith(LOGICAL_PREFIX)
      ? storagePath.slice(LOGICAL_PREFIX.length)
      : storagePath;

    const repositoryRoot = resolveRepositoryRoot();
    const absoluteFolderPath = path.resolve(repositoryRoot, subPath);

    if (fs.existsSync(absoluteFolderPath)) {
      throw new ConflictException({
        message: `Version conflict — folder already exists for this approved version`,
        storagePath,
        hint: `Increment the version (e.g. v1.1) to create a new approved entry`,
      });
    }

    const documentId = generateDocumentId(dto.documentCode, dto.version);

    this.logger.log(`Creating storage folder: ${absoluteFolderPath}`);
    fs.mkdirSync(absoluteFolderPath, { recursive: true });

    const documentPath = path.join(absoluteFolderPath, 'document.md');
    const metadataPath = path.join(absoluteFolderPath, 'metadata.json');

    const markdownContent = this.buildMarkdown(dto, storagePath);
    const metadataContent = this.buildMetadata(dto, storagePath, documentId, routing);

    fs.writeFileSync(documentPath, markdownContent, 'utf-8');
    fs.writeFileSync(metadataPath, JSON.stringify(metadataContent, null, 2), 'utf-8');

    this.logger.log(`Written document.md and metadata.json to: ${absoluteFolderPath}`);

    return {
      documentId,
      storagePath,
      documentPath: path.join(storagePath, 'document.md'),
      metadataPath: path.join(storagePath, 'metadata.json'),
    };
  }

  listMetadataFiles(): string[] {
    const root = resolveRepositoryRoot();
    if (!fs.existsSync(root)) {
      return [];
    }
    const results: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(fullPath);
        } else if (entry.name === 'metadata.json') {
          results.push(fullPath);
        }
      }
    };
    walk(root);
    return results;
  }

  listDocuments(filters?: DocumentFilterDto): DocumentMetadata[] {
    const metadataFiles = this.listMetadataFiles();
    const documents: DocumentMetadata[] = [];
    for (const filePath of metadataFiles) {
      try {
        const raw = fs.readFileSync(filePath, 'utf-8');
        const meta = JSON.parse(raw) as DocumentMetadata;
        documents.push(meta);
      } catch {
        this.logger.warn(`Could not parse metadata file: ${filePath}`);
      }
    }
    return filters ? this.applyDocumentFilters(documents, filters) : documents;
  }

  findDocumentById(documentId: string, includeContent = false): DocumentMetadata {
    const all = this.listDocuments();
    const found = all.find((d) => d.documentId === documentId);
    if (!found) {
      throw new NotFoundException(`Document not found: ${documentId}`);
    }
    if (includeContent) {
      return { ...found, documentContent: this.readDocumentContent(found.storagePath) };
    }
    return found;
  }

  readDocumentContent(storagePath: string): string {
    const LOGICAL_PREFIX = 'storage/repository/';
    const subPath = storagePath.startsWith(LOGICAL_PREFIX)
      ? storagePath.slice(LOGICAL_PREFIX.length)
      : storagePath;
    const absolutePath = path.resolve(resolveRepositoryRoot(), subPath, 'document.md');
    if (!fs.existsSync(absolutePath)) {
      return '';
    }
    return fs.readFileSync(absolutePath, 'utf-8');
  }

  applyDocumentFilters(
    documents: DocumentMetadata[],
    filters: DocumentFilterDto,
  ): DocumentMetadata[] {
    return documents.filter((doc) => {
      if (filters.documentCode && doc.documentCode !== filters.documentCode) return false;
      if (filters.documentTitle &&
        !doc.documentTitle.toLowerCase().includes(filters.documentTitle.toLowerCase())) return false;
      if (filters.moduleCode && doc.moduleCode !== filters.moduleCode) return false;
      if (filters.subModuleCode && doc.subModuleCode !== filters.subModuleCode) return false;
      if (filters.chapterCode && doc.chapterCode !== filters.chapterCode) return false;
      if (filters.documentType && doc.documentType !== filters.documentType) return false;
      if (filters.version && doc.version !== filters.version) return false;
      if (filters.sourcePlatform && doc.sourcePlatform !== filters.sourcePlatform) return false;
      if (filters.status && doc.status !== filters.status) return false;
      if (filters.tag && !doc.tags.includes(filters.tag)) return false;
      return true;
    });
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
    documentId: string,
    routing?: RoutingMetadata,
  ): Record<string, unknown> {
    return {
      documentId,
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
      projectId: routing?.projectId ?? null,
      fileType: routing?.fileType ?? null,
      repositoryProvider: routing?.repositoryProvider ?? null,
      repositoryRoot: routing?.repositoryRoot ?? null,
      sectionKey: routing?.sectionKey ?? null,
      sectionDisplayName: routing?.sectionDisplayName ?? null,
      routingReason: routing?.routingReason ?? null,
      matchedRuleId: routing?.matchedRuleId ?? null,
      matchedRuleName: routing?.matchedRuleName ?? null,
      createdAt: new Date().toISOString(),
    };
  }
}

