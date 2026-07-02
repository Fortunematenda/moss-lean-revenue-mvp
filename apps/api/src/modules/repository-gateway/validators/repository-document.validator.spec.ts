import { CreateRepositoryDocumentDto } from '../dto/create-repository-document.dto';
import {
  validateRequiredMetadata,
  validateStatus,
  validateSourcePlatform,
  validateVersionFormat,
  validateApprovedDocumentRules,
  validateCreateDocument,
  generateStoragePath,
} from './repository-document.validator';

const baseApprovedDto: CreateRepositoryDocumentDto = {
  documentTitle: 'Test Document',
  documentCode: 'MOSS-CAT-901-SPEC-001',
  projectName: 'MOSS Lean Revenue MVP',
  clientName: 'MOSS Internal',
  moduleCode: 'MOSS-CAT',
  moduleName: 'MOSS Categorisation Module',
  subModuleCode: '901',
  subModuleName: 'Revenue Generation',
  chapterCode: 'revenue-generation-mvp',
  chapterName: 'Revenue Generation MVP',
  documentType: 'specification',
  version: 'v1.0',
  status: 'approved',
  sourcePlatform: 'chatgpt',
  createdBy: 'John Smith',
  approvedBy: 'Jane Doe',
  dateCreated: '2026-07-02',
  dateApproved: '2026-07-02',
  tags: ['revenue', 'specification'],
  summary: 'A test document.',
  documentContent: '## Content\n\nThis is the document content.',
};

const baseDraftDto: CreateRepositoryDocumentDto = {
  ...baseApprovedDto,
  status: 'draft',
  version: 'v0.1',
  approvedBy: undefined,
  dateApproved: undefined,
  documentContent: undefined,
};

describe('validateRequiredMetadata', () => {
  it('returns no errors for a fully populated DTO', () => {
    expect(validateRequiredMetadata(baseApprovedDto)).toHaveLength(0);
  });

  it('returns an error for each missing required field', () => {
    const dto = { ...baseApprovedDto, documentTitle: '', summary: '' };
    const errors = validateRequiredMetadata(dto);
    expect(errors).toContain('documentTitle is required');
    expect(errors).toContain('summary is required');
  });

  it('accepts an empty tags array (tags are optional content)', () => {
    const dto = { ...baseApprovedDto, tags: [] };
    const errors = validateRequiredMetadata(dto);
    expect(errors).not.toContain('tags is required');
    expect(errors).not.toContain('tags must be an array (use [] for no tags)');
  });

  it('returns an error when tags is not an array', () => {
    const dto = { ...baseApprovedDto, tags: 'revenue' as unknown as string[] };
    const errors = validateRequiredMetadata(dto);
    expect(errors).toContain('tags must be an array (use [] for no tags)');
  });
});

describe('validateStatus', () => {
  it('accepts all valid statuses', () => {
    expect(validateStatus('draft')).toHaveLength(0);
    expect(validateStatus('review')).toHaveLength(0);
    expect(validateStatus('approved')).toHaveLength(0);
    expect(validateStatus('archived')).toHaveLength(0);
  });

  it('rejects an invalid status', () => {
    const errors = validateStatus('published');
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/status must be one of/);
  });
});

describe('validateSourcePlatform', () => {
  it('accepts all valid source platforms', () => {
    expect(validateSourcePlatform('chatgpt')).toHaveLength(0);
    expect(validateSourcePlatform('claude')).toHaveLength(0);
    expect(validateSourcePlatform('gemini')).toHaveLength(0);
    expect(validateSourcePlatform('manual')).toHaveLength(0);
    expect(validateSourcePlatform('other')).toHaveLength(0);
  });

  it('rejects an invalid source platform', () => {
    const errors = validateSourcePlatform('openai');
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/sourcePlatform must be one of/);
  });
});

describe('validateVersionFormat', () => {
  it('accepts valid version formats', () => {
    expect(validateVersionFormat('v0.1')).toHaveLength(0);
    expect(validateVersionFormat('v0.9')).toHaveLength(0);
    expect(validateVersionFormat('v1.0')).toHaveLength(0);
    expect(validateVersionFormat('v1.2')).toHaveLength(0);
    expect(validateVersionFormat('v2.0')).toHaveLength(0);
    expect(validateVersionFormat('v10.5')).toHaveLength(0);
  });

  it('rejects versions without v prefix', () => {
    const errors = validateVersionFormat('1.0');
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/version format is invalid/);
  });

  it('rejects versions with no minor number', () => {
    expect(validateVersionFormat('v1')).toHaveLength(1);
  });

  it('rejects freetext versions', () => {
    expect(validateVersionFormat('version1')).toHaveLength(1);
  });

  it('rejects v.MINOR format', () => {
    expect(validateVersionFormat('v.1')).toHaveLength(1);
  });
});

describe('validateApprovedDocumentRules', () => {
  it('passes a valid approved document', () => {
    expect(validateApprovedDocumentRules(baseApprovedDto)).toHaveLength(0);
  });

  it('rejects approved document missing approvedBy', () => {
    const dto = { ...baseApprovedDto, approvedBy: undefined };
    const errors = validateApprovedDocumentRules(dto);
    expect(errors).toContain('approvedBy is required when status is approved');
  });

  it('rejects approved document missing dateApproved', () => {
    const dto = { ...baseApprovedDto, dateApproved: undefined };
    const errors = validateApprovedDocumentRules(dto);
    expect(errors).toContain('dateApproved is required when status is approved');
  });

  it('rejects approved document using v0.x version', () => {
    const dto = { ...baseApprovedDto, version: 'v0.3' };
    const errors = validateApprovedDocumentRules(dto);
    expect(errors.some((e) => e.includes('v0.x versions are for drafts only'))).toBe(true);
  });

  it('rejects draft document using v1.x version', () => {
    const dto = { ...baseDraftDto, version: 'v1.0' };
    const errors = validateApprovedDocumentRules(dto);
    expect(errors.some((e) => e.includes('v1.0+ is reserved for approved documents'))).toBe(true);
  });

  it('rejects review document using v2.x version', () => {
    const dto = { ...baseDraftDto, status: 'review' as const, version: 'v2.0' };
    const errors = validateApprovedDocumentRules(dto);
    expect(errors.some((e) => e.includes('v1.0+ is reserved for approved documents'))).toBe(true);
  });

  it('passes a valid draft with v0.x version', () => {
    expect(validateApprovedDocumentRules(baseDraftDto)).toHaveLength(0);
  });

  it('rejects approved document missing documentContent', () => {
    const dto = { ...baseApprovedDto, documentContent: undefined };
    const errors = validateApprovedDocumentRules(dto);
    expect(errors).toContain('documentContent is required when status is approved');
  });

  it('rejects approved document with empty documentContent', () => {
    const dto = { ...baseApprovedDto, documentContent: '   ' };
    const errors = validateApprovedDocumentRules(dto);
    expect(errors).toContain('documentContent is required when status is approved');
  });
});

describe('validateCreateDocument', () => {
  it('passes a fully valid approved document', () => {
    const result = validateCreateDocument(baseApprovedDto);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('passes a fully valid draft document', () => {
    const result = validateCreateDocument(baseDraftDto);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('fails when status is invalid', () => {
    const dto = { ...baseApprovedDto, status: 'published' } as unknown as CreateRepositoryDocumentDto;
    const result = validateCreateDocument(dto);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('status must be one of'))).toBe(true);
  });

  it('fails when sourcePlatform is invalid', () => {
    const dto = { ...baseApprovedDto, sourcePlatform: 'openai' } as unknown as CreateRepositoryDocumentDto;
    const result = validateCreateDocument(dto);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('sourcePlatform must be one of'))).toBe(true);
  });

  it('fails when version format is invalid', () => {
    const dto = { ...baseApprovedDto, version: '1.0' };
    const result = validateCreateDocument(dto);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('version format is invalid'))).toBe(true);
  });

  it('fails when approved document uses v0.x version', () => {
    const dto = { ...baseApprovedDto, version: 'v0.3' };
    const result = validateCreateDocument(dto);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('v0.x versions are for drafts only'))).toBe(true);
  });
});

describe('generateStoragePath', () => {
  it('generates the correct storage path for an approved document', () => {
    const path = generateStoragePath(baseApprovedDto);
    expect(path).toBe(
      'storage/repository/physical-risk/moss/modules/MOSS-CAT/901/revenue-generation-mvp/specification/v1.0/',
    );
  });

  it('prepends v if version does not start with v', () => {
    const dto = { ...baseApprovedDto, version: '2.0' };
    const path = generateStoragePath(dto);
    expect(path).toContain('/v2.0/');
  });
});
