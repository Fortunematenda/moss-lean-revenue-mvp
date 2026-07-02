import { CreateRepositoryDocumentDto } from '../dto/create-repository-document.dto';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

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
  'tags',
  'summary',
];

const VALID_STATUSES = ['draft', 'review', 'approved', 'archived'];

const VALID_SOURCE_PLATFORMS = ['chatgpt', 'claude', 'gemini', 'manual', 'other'];

export function validateCreateDocument(
  dto: CreateRepositoryDocumentDto,
): ValidationResult {
  const errors: string[] = [];

  for (const field of REQUIRED_FIELDS) {
    const value = dto[field];
    if (value === undefined || value === null || value === '') {
      errors.push(`${field} is required`);
    }
  }

  if (dto.status && !VALID_STATUSES.includes(dto.status)) {
    errors.push(`status must be one of: ${VALID_STATUSES.join(', ')}`);
  }

  if (dto.sourcePlatform && !VALID_SOURCE_PLATFORMS.includes(dto.sourcePlatform)) {
    errors.push(`sourcePlatform must be one of: ${VALID_SOURCE_PLATFORMS.join(', ')}`);
  }

  if (dto.status === 'approved') {
    if (!dto.approvedBy) {
      errors.push('approvedBy is required when status is approved');
    }
    if (!dto.dateApproved) {
      errors.push('dateApproved is required when status is approved');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function generateStoragePath(dto: CreateRepositoryDocumentDto): string {
  const base = 'storage/repository/physical-risk/moss/modules';
  const module = dto.moduleCode.toLowerCase();
  const sub = dto.subModuleCode.toLowerCase();
  const chapter = dto.chapterCode.toLowerCase();
  const docType = dto.documentType.toLowerCase();
  const version = dto.version.toLowerCase().startsWith('v')
    ? dto.version.toLowerCase()
    : `v${dto.version.toLowerCase()}`;
  return `${base}/${module}/${sub}/${chapter}/${docType}/${version}/`;
}
