import { CreateRepositoryDocumentDto } from '../dto/create-repository-document.dto';
import { DocumentStatus, SourcePlatform } from '../models/repository-document.model';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

// vMAJOR.MINOR — e.g. v0.1, v1.0, v1.2, v2.0
const VERSION_REGEX = /^v\d+\.\d+$/;

const REQUIRED_FIELDS: (keyof CreateRepositoryDocumentDto)[] = [
  'documentTitle',
  'documentCode',
  'projectName',
  'clientName',
  'moduleCode',
  'moduleName',
  'subModuleCode',
  'subModuleName',
  'chapterCode',
  'chapterName',
  'documentType',
  'version',
  'status',
  'sourcePlatform',
  'createdBy',
  'dateCreated',
  'summary',
];

export function validateRequiredMetadata(
  dto: CreateRepositoryDocumentDto,
): string[] {
  const errors: string[] = [];
  for (const field of REQUIRED_FIELDS) {
    const value = dto[field];
    const isEmpty = value === undefined || value === null || value === '';
    if (isEmpty) {
      errors.push(`${field} is required`);
    }
  }
  if (!Array.isArray(dto.tags)) {
    errors.push('tags must be an array (use [] for no tags)');
  }
  return errors;
}

export function validateStatus(status: string): string[] {
  const VALID: DocumentStatus[] = ['draft', 'review', 'approved', 'archived'];
  if (!VALID.includes(status as DocumentStatus)) {
    return [`status must be one of: ${VALID.join(', ')}`];
  }
  return [];
}

export function validateSourcePlatform(platform: string): string[] {
  const VALID: SourcePlatform[] = ['chatgpt', 'claude', 'gemini', 'manual', 'other'];
  if (!VALID.includes(platform as SourcePlatform)) {
    return [`sourcePlatform must be one of: ${VALID.join(', ')}`];
  }
  return [];
}

export function validateVersionFormat(version: string): string[] {
  if (!VERSION_REGEX.test(version)) {
    return [
      `version format is invalid: "${version}". Must match vMAJOR.MINOR (e.g. v0.1, v1.0, v2.0)`,
    ];
  }
  return [];
}

export function validateApprovedDocumentRules(
  dto: CreateRepositoryDocumentDto,
): string[] {
  const errors: string[] = [];

  if (dto.status === 'approved') {
    if (!dto.approvedBy) {
      errors.push('approvedBy is required when status is approved');
    }
    if (!dto.dateApproved) {
      errors.push('dateApproved is required when status is approved');
    }
    if (!dto.documentContent || dto.documentContent.trim() === '') {
      errors.push('documentContent is required when status is approved');
    }
    if (VERSION_REGEX.test(dto.version) && dto.version.startsWith('v0.')) {
      errors.push(
        `approved documents must use v1.0 or higher — v0.x versions are for drafts only`,
      );
    }
  }

  if (dto.status === 'draft' || dto.status === 'review') {
    if (VERSION_REGEX.test(dto.version) && !dto.version.startsWith('v0.')) {
      errors.push(
        `draft/review documents must use v0.x version — v1.0+ is reserved for approved documents`,
      );
    }
  }

  return errors;
}

export function validateCreateDocument(
  dto: CreateRepositoryDocumentDto,
): ValidationResult {
  const errors: string[] = [
    ...validateRequiredMetadata(dto),
    ...(dto.status ? validateStatus(dto.status) : []),
    ...(dto.sourcePlatform ? validateSourcePlatform(dto.sourcePlatform) : []),
    ...(dto.version ? validateVersionFormat(dto.version) : []),
    ...validateApprovedDocumentRules(dto),
  ];

  return { valid: errors.length === 0, errors };
}

export function generateStoragePath(dto: CreateRepositoryDocumentDto): string {
  const base = 'storage/repository/physical-risk/moss/modules';
  return [
    base,
    dto.moduleCode,
    dto.subModuleCode,
    dto.chapterCode,
    dto.documentType,
    dto.version.startsWith('v') ? dto.version : `v${dto.version}`,
    '',
  ].join('/');
}
