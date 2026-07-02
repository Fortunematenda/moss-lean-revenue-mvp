import { Injectable } from '@nestjs/common';
import { CreateRepositoryDocumentDto } from './dto/create-repository-document.dto';
import { UpdateRepositoryDocumentDto } from './dto/update-repository-document.dto';
import { RepositoryDocument } from './models/repository-document.model';
import {
  validateCreateDocument,
  generateStoragePath,
} from './validators/repository-document.validator';

@Injectable()
export class RepositoryGatewayService {
  create(dto: CreateRepositoryDocumentDto): {
    message: string;
    document: Partial<RepositoryDocument>;
    validationErrors?: string[];
  } {
    const validation = validateCreateDocument(dto);

    if (!validation.valid) {
      return {
        message: 'Validation failed — document not created',
        document: dto,
        validationErrors: validation.errors,
      };
    }

    const storagePath =
      dto.status === 'approved' ? generateStoragePath(dto) : null;

    const placeholder: Partial<RepositoryDocument> = {
      id: 'placeholder-id',
      ...dto,
      storagePath,
      content: dto.content ?? null,
      approvedBy: dto.approvedBy ?? null,
      dateApproved: dto.dateApproved ?? null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return {
      message:
        dto.status === 'approved'
          ? 'Document accepted — storage pending implementation'
          : 'Document draft created — storage pending implementation',
      document: placeholder,
    };
  }

  findAll(): { message: string; documents: RepositoryDocument[] } {
    return {
      message: 'Document retrieval pending implementation',
      documents: [],
    };
  }

  findOne(id: string): { message: string; document: null } {
    return {
      message: `Document retrieval for id ${id} pending implementation`,
      document: null,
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
