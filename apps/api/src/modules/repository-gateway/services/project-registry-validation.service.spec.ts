import { ProjectRegistryValidationService } from './project-registry-validation.service';
import { ProjectRegistryService } from './project-registry.service';
import { ProjectConfig } from '../models/project-registry.model';

jest.mock('./project-registry.service');

function makeService(projects: ProjectConfig[]): ProjectRegistryValidationService {
  const registry = new (ProjectRegistryService as jest.MockedClass<typeof ProjectRegistryService>)();
  (registry.findAll as jest.Mock).mockReturnValue(projects);
  return new ProjectRegistryValidationService(registry);
}

const VALID_SECTIONS = [
  { sectionKey: 'master-document-index', displayName: 'Master Document Index', order: 1, enabled: true, acceptedDocumentTypes: [] },
  { sectionKey: 'version-register', displayName: 'Version Register', order: 2, enabled: true, acceptedDocumentTypes: [] },
  { sectionKey: 'technical-specifications', displayName: 'Technical Specifications', order: 3, enabled: true, acceptedDocumentTypes: ['specification'] },
];

const VALID_PROJECT: ProjectConfig = {
  projectId: 'physical-risk-moss',
  projectName: 'MOSS Lean Revenue MVP',
  clientName: 'Physical Risk Consultancy',
  repositoryProvider: 'local',
  repositoryRoot: 'storage/repository/physical-risk/moss',
  defaultDirectoryTemplateId: 'rfp-001-standard',
  sections: VALID_SECTIONS,
  routingRules: [],
  allowedSources: ['chatgpt'],
  allowedFileTypes: ['md'],
  notionConfig: null,
  createdAt: '2026-07-02T00:00:00.000Z',
  updatedAt: '2026-07-02T00:00:00.000Z',
};

// ── validateRegistry ──────────────────────────────────────────────────────────

describe('ProjectRegistryValidationService — validateRegistry', () => {
  it('valid default registry passes with no errors', () => {
    const svc = makeService([VALID_PROJECT]);
    const result = svc.validateRegistry();
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('returns projectCount correctly', () => {
    const svc = makeService([VALID_PROJECT]);
    const result = svc.validateRegistry();
    expect(result.projectCount).toBe(1);
  });

  it('returns validatedAt timestamp', () => {
    const svc = makeService([VALID_PROJECT]);
    const result = svc.validateRegistry();
    expect(result.validatedAt).toBeTruthy();
    expect(() => new Date(result.validatedAt)).not.toThrow();
  });

  it('valid=false when there are errors', () => {
    const badProject = { ...VALID_PROJECT, projectId: '' };
    const svc = makeService([badProject]);
    const result = svc.validateRegistry();
    expect(result.valid).toBe(false);
  });
});

// ── project-level rules ───────────────────────────────────────────────────────

describe('ProjectRegistryValidationService — project-level rules', () => {
  it('missing projectId returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, projectId: '' }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'MISSING_PROJECT_ID')).toBe(true);
  });

  it('missing projectName returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, projectName: '' }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'MISSING_PROJECT_NAME')).toBe(true);
  });

  it('missing clientName returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, clientName: '' }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'MISSING_CLIENT_NAME')).toBe(true);
  });

  it('invalid repositoryProvider returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, repositoryProvider: 'ftp' as never }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'INVALID_REPOSITORY_PROVIDER')).toBe(true);
  });

  it('valid repositoryProvider "local" passes', () => {
    const svc = makeService([{ ...VALID_PROJECT, repositoryProvider: 'local' }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'INVALID_REPOSITORY_PROVIDER')).toBe(false);
  });

  it('valid repositoryProvider "notion" passes', () => {
    const svc = makeService([{ ...VALID_PROJECT, repositoryProvider: 'notion' }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'INVALID_REPOSITORY_PROVIDER')).toBe(false);
  });

  it('missing repositoryRoot returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, repositoryRoot: '' }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'MISSING_REPOSITORY_ROOT')).toBe(true);
  });

  it('missing defaultDirectoryTemplateId returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, defaultDirectoryTemplateId: '' }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'MISSING_DEFAULT_TEMPLATE_ID')).toBe(true);
  });
});

// ── directory section rules ───────────────────────────────────────────────────

describe('ProjectRegistryValidationService — directory section rules', () => {
  it('empty sections returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, sections: [] }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'EMPTY_SECTIONS')).toBe(true);
  });

  it('section missing sectionKey returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, sections: [
      ...VALID_SECTIONS,
      { sectionKey: '', displayName: 'Bad', order: 10, enabled: true, acceptedDocumentTypes: [] },
    ]}]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'MISSING_SECTION_KEY')).toBe(true);
  });

  it('section missing displayName returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, sections: [
      ...VALID_SECTIONS,
      { sectionKey: 'extras', displayName: '', order: 10, enabled: true, acceptedDocumentTypes: [] },
    ]}]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'MISSING_SECTION_DISPLAY_NAME')).toBe(true);
  });

  it('duplicate sectionKey returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, sections: [
      ...VALID_SECTIONS,
      { sectionKey: 'technical-specifications', displayName: 'Dup', order: 10, enabled: true, acceptedDocumentTypes: [] },
    ]}]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'DUPLICATE_SECTION_KEY')).toBe(true);
  });

  it('duplicate section order returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, sections: [
      ...VALID_SECTIONS,
      { sectionKey: 'extras', displayName: 'Extras', order: 3, enabled: true, acceptedDocumentTypes: [] },
    ]}]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'DUPLICATE_SECTION_ORDER')).toBe(true);
  });

  it('disabled section returns warning', () => {
    const svc = makeService([{ ...VALID_PROJECT, sections: [
      ...VALID_SECTIONS.filter((s) => s.sectionKey !== 'technical-specifications'),
      { sectionKey: 'technical-specifications', displayName: 'Technical Specifications', order: 3, enabled: false, acceptedDocumentTypes: [] },
    ]}]);
    const result = svc.validateRegistry();
    expect(result.warnings.some((w) => w.code === 'DISABLED_SECTION')).toBe(true);
  });

  it('missing master-document-index section returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, sections: VALID_SECTIONS.filter((s) => s.sectionKey !== 'master-document-index') }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'MISSING_REQUIRED_SYSTEM_SECTION' && e.sectionKey === 'master-document-index')).toBe(true);
  });

  it('missing version-register section returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, sections: VALID_SECTIONS.filter((s) => s.sectionKey !== 'version-register') }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'MISSING_REQUIRED_SYSTEM_SECTION' && e.sectionKey === 'version-register')).toBe(true);
  });

  it('acceptedDocumentTypes not an array returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, sections: [
      ...VALID_SECTIONS,
      { sectionKey: 'extras', displayName: 'Extras', order: 10, enabled: true, acceptedDocumentTypes: 'bad' as never },
    ]}]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'INVALID_ACCEPTED_DOCUMENT_TYPES')).toBe(true);
  });

  it('invalid section order (non-integer) returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, sections: [
      ...VALID_SECTIONS,
      { sectionKey: 'extras', displayName: 'Extras', order: 0, enabled: true, acceptedDocumentTypes: [] },
    ]}]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'INVALID_SECTION_ORDER')).toBe(true);
  });
});

// ── allowed sources rules ─────────────────────────────────────────────────────

describe('ProjectRegistryValidationService — allowedSources rules', () => {
  it('empty allowedSources returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, allowedSources: [] }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'EMPTY_ALLOWED_SOURCES')).toBe(true);
  });

  it('duplicate allowedSources returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, allowedSources: ['chatgpt', 'chatgpt'] }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'DUPLICATE_ALLOWED_SOURCE')).toBe(true);
  });

  it('blank allowedSource returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, allowedSources: ['chatgpt', ''] }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'BLANK_ALLOWED_SOURCE')).toBe(true);
  });

  it('no recommended source returns warning', () => {
    const svc = makeService([{ ...VALID_PROJECT, allowedSources: ['proprietary-tool'] }]);
    const result = svc.validateRegistry();
    expect(result.warnings.some((w) => w.code === 'NO_RECOMMENDED_SOURCE')).toBe(true);
  });

  it('recommended source does not produce NO_RECOMMENDED_SOURCE warning', () => {
    const svc = makeService([{ ...VALID_PROJECT, allowedSources: ['chatgpt'] }]);
    const result = svc.validateRegistry();
    expect(result.warnings.some((w) => w.code === 'NO_RECOMMENDED_SOURCE')).toBe(false);
  });
});

// ── allowed file types rules ──────────────────────────────────────────────────

describe('ProjectRegistryValidationService — allowedFileTypes rules', () => {
  it('empty allowedFileTypes returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, allowedFileTypes: [] }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'EMPTY_ALLOWED_FILE_TYPES')).toBe(true);
  });

  it('duplicate allowedFileTypes returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, allowedFileTypes: ['md', 'md'] }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'DUPLICATE_ALLOWED_FILE_TYPE')).toBe(true);
  });

  it('blank allowedFileType returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, allowedFileTypes: ['md', ''] }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'BLANK_ALLOWED_FILE_TYPE')).toBe(true);
  });

  it('file type with leading dot returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, allowedFileTypes: ['.md'] }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'FILE_TYPE_HAS_LEADING_DOT')).toBe(true);
  });

  it('missing md returns warning', () => {
    const svc = makeService([{ ...VALID_PROJECT, allowedFileTypes: ['pdf'] }]);
    const result = svc.validateRegistry();
    expect(result.warnings.some((w) => w.code === 'MD_NOT_ALLOWED')).toBe(true);
  });

  it('md present does not trigger MD_NOT_ALLOWED warning', () => {
    const svc = makeService([{ ...VALID_PROJECT, allowedFileTypes: ['md', 'pdf'] }]);
    const result = svc.validateRegistry();
    expect(result.warnings.some((w) => w.code === 'MD_NOT_ALLOWED')).toBe(false);
  });
});

// ── routing rule rules ────────────────────────────────────────────────────────

describe('ProjectRegistryValidationService — routing rule rules', () => {
  const baseRule = {
    ruleId: 'rule-001',
    ruleName: 'Spec Rule',
    priority: 1,
    enabled: true,
    match: { documentType: 'specification' },
    destinationSectionKey: 'technical-specifications',
  };

  it('valid routing rule passes', () => {
    const svc = makeService([{ ...VALID_PROJECT, routingRules: [baseRule] }]);
    const result = svc.validateRegistry();
    const ruleErrors = result.errors.filter((e) => e.ruleId === 'rule-001');
    expect(ruleErrors).toHaveLength(0);
  });

  it('routing rule missing ruleId returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, routingRules: [{ ...baseRule, ruleId: '' }] }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'MISSING_RULE_ID')).toBe(true);
  });

  it('routing rule missing ruleName returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, routingRules: [{ ...baseRule, ruleName: '' }] }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'MISSING_RULE_NAME')).toBe(true);
  });

  it('routing rule missing destinationSectionKey returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, routingRules: [{ ...baseRule, destinationSectionKey: '' }] }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'MISSING_DESTINATION_SECTION_KEY')).toBe(true);
  });

  it('routing rule destinationSectionKey not matching any section returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, routingRules: [{ ...baseRule, destinationSectionKey: 'nonexistent-section' }] }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'UNKNOWN_DESTINATION_SECTION')).toBe(true);
  });

  it('routing rule destination section disabled returns error', () => {
    const disabledSections = [
      ...VALID_SECTIONS.filter((s) => s.sectionKey !== 'technical-specifications'),
      { sectionKey: 'technical-specifications', displayName: 'Tech Specs', order: 3, enabled: false, acceptedDocumentTypes: [] },
    ];
    const svc = makeService([{ ...VALID_PROJECT, sections: disabledSections, routingRules: [baseRule] }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'DESTINATION_SECTION_DISABLED')).toBe(true);
  });

  it('duplicate routing ruleId returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, routingRules: [
      baseRule,
      { ...baseRule, priority: 2 },
    ]}]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'DUPLICATE_RULE_ID')).toBe(true);
  });

  it('duplicate routing priority returns warning', () => {
    const svc = makeService([{ ...VALID_PROJECT, routingRules: [
      baseRule,
      { ...baseRule, ruleId: 'rule-002', priority: 1 },
    ]}]);
    const result = svc.validateRegistry();
    expect(result.warnings.some((w) => w.code === 'DUPLICATE_RULE_PRIORITY')).toBe(true);
  });

  it('routing rule with empty match returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, routingRules: [{ ...baseRule, match: {} }] }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'EMPTY_RULE_MATCH')).toBe(true);
  });

  it('routing rule sourcePlatform not in allowedSources returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, routingRules: [
      { ...baseRule, match: { sourcePlatform: 'unknown-tool' } },
    ]}]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'RULE_SOURCE_NOT_ALLOWED')).toBe(true);
  });

  it('routing rule fileType not in allowedFileTypes returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, routingRules: [
      { ...baseRule, match: { fileType: 'docx' } },
    ]}]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'RULE_FILE_TYPE_NOT_ALLOWED')).toBe(true);
  });

  it('routing rule invalid priority returns error', () => {
    const svc = makeService([{ ...VALID_PROJECT, routingRules: [{ ...baseRule, priority: 0 }] }]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'INVALID_RULE_PRIORITY')).toBe(true);
  });

  it('routing rule sourcePlatform in allowedSources passes', () => {
    const svc = makeService([{ ...VALID_PROJECT, routingRules: [
      { ...baseRule, match: { sourcePlatform: 'chatgpt' } },
    ]}]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'RULE_SOURCE_NOT_ALLOWED')).toBe(false);
  });

  it('routing rule fileType in allowedFileTypes passes', () => {
    const svc = makeService([{ ...VALID_PROJECT, routingRules: [
      { ...baseRule, match: { fileType: 'md' } },
    ]}]);
    const result = svc.validateRegistry();
    expect(result.errors.some((e) => e.code === 'RULE_FILE_TYPE_NOT_ALLOWED')).toBe(false);
  });
});
