import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateRepositoryDocumentDto } from './dto/create-repository-document.dto';
import { UpdateRepositoryDocumentDto } from './dto/update-repository-document.dto';
import { DocumentMetadata, RepositoryDocument } from './models/repository-document.model';
import {
  validateCreateDocument,
  generateStoragePath,
} from './validators/repository-document.validator';
import { RepositoryStorageService } from './services/repository-storage.service';
import { DocumentFilterDto } from './dto/document-filter.dto';

@Injectable()
export class RepositoryGatewayService {
  constructor(private readonly storageService: RepositoryStorageService) {}

  create(dto: CreateRepositoryDocumentDto): {
    message: string;
    document: Partial<RepositoryDocument> & { documentId?: string };
    storedFiles?: { documentPath: string; metadataPath: string };
  } {
    const validation = validateCreateDocument(dto);

    if (!validation.valid) {
      throw new BadRequestException({
        message: 'Validation failed — document not created',
        errors: validation.errors,
      });
    }

    const isApproved = dto.status === 'approved';
    const storagePath = isApproved ? generateStoragePath(dto) : null;

    let storedFiles: { documentPath: string; metadataPath: string } | undefined;
    let documentId: string | undefined;

    if (isApproved) {
      const result = this.storageService.writeApprovedDocument(dto, storagePath!);
      documentId = result.documentId;
      storedFiles = {
        documentPath: result.documentPath,
        metadataPath: result.metadataPath,
      };
    }

    const document = {
      id: documentId ?? 'draft-placeholder',
      documentId,
      ...dto,
      storagePath,
      content: dto.documentContent ?? dto.content ?? null,
      approvedBy: dto.approvedBy ?? null,
      dateApproved: dto.dateApproved ?? null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const message = isApproved
      ? `Document approved and written to local repository at: ${storagePath}`
      : `Document submitted with status "${dto.status}" — document remains outside the official repository until approved.`;

    return { message, document, storedFiles };
  }

  findAll(filters?: DocumentFilterDto): { message: string; documents: DocumentMetadata[]; total: number } {
    const documents = this.storageService.listDocuments(filters);
    return {
      message: `Found ${documents.length} document(s) in the repository`,
      documents,
      total: documents.length,
    };
  }

  findOne(id: string, includeContent = false): { message: string; document: DocumentMetadata } {
    const document = this.storageService.findDocumentById(id, includeContent);
    return {
      message: `Document retrieved: ${id}`,
      document,
    };
  }

  update(
    id: string,
    dto: UpdateRepositoryDocumentDto,
  ): { message: string; id: string; updates: UpdateRepositoryDocumentDto } {
    return {
      message: `Document update for id ${id} pending implementation`,
      id,
      updates: dto,
    };
  }

  health(): { status: string; module: string } {
    return {
      status: 'ok',
      module: 'RepositoryGateway',
    };
  }
}
