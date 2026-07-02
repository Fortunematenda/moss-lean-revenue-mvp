import { BadRequestException, Injectable } from '@nestjs/common';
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

    const document: Partial<RepositoryDocument> = {
      id: 'placeholder-id',
      ...dto,
      storagePath,
      content: dto.content ?? null,
      approvedBy: dto.approvedBy ?? null,
      dateApproved: dto.dateApproved ?? null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const message = isApproved
      ? `Document accepted — official storagePath generated. Persistence pending implementation.`
      : `Document submitted with status "${dto.status}" — document remains outside the official repository until approved.`;

    return { message, document };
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
