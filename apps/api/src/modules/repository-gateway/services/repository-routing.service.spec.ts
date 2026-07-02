import { BadRequestException, NotFoundException } from '@nestjs/common';
import { RepositoryRoutingService, DOCUMENT_TYPE_FALLBACK_MAP } from './repository-routing.service';
import { ProjectRegistryService } from './project-registry.service';
import { ProjectConfig } from '../models/project-registry.model';
import { DEFAULT_DIRECTORY_SECTIONS } from '../data/default-directory-template';

// ── Mock project configs ──────────────────────────────────────────────────────

const BASE_PROJECT: ProjectConfig = {
  projectId: 'physical-risk-moss',
  projectName: 'MOSS Lean Revenue MVP',
  clientName: 'Physical Risk Consultancy',
  repositoryProvider: 'local',
  repositoryRoot: 'storage/repository/physical-risk/moss',
  defaultDirectoryTemplateId: 'rfp-001-standard',
  sections: DEFAULT_DIRECTORY_SECTIONS.map((s) => ({ ...s })),
  routingRules: [],
  allowedSources: ['chatgpt', 'claude', 'gemini', 'microsoft-word', 'local-folder', 'website-workflow', 'manual'],
  allowedFileTypes: ['md', 'json', 'docx', 'pdf', 'txt'],
  notionConfig: { workspaceId: '', rootPageId: '', databaseIds: {}, enabled: false },
  createdAt: '2026-07-02T00:00:00.000Z',
  updatedAt: '2026-07-02T00:00:00.000Z',
};

const BASE_INPUT = {
  projectId: 'physical-risk-moss',
  sourcePlatform: 'chatgpt',
  fileType: 'md',
  documentType: 'specification',
  documentCode: 'MOSS-CAT-901-SPEC-001',
  version: 'v1.0',
  title: 'Revenue Generation MVP Specification',
};

function makeService(projectOverride?: Partial<ProjectConfig>): RepositoryRoutingService {
  const project: ProjectConfig = { ...BASE_PROJECT, ...projectOverride };
  const mockRegistry = {
    findByProjectId: jest.fn((id: string) => {
      if (id !== project.projectId) throw new NotFoundException(`Project not found: ${id}`);
      return project;
    }),
  } as unknown as ProjectRegistryService;
  return new RepositoryRoutingService(mockRegistry);
}

// ── DOCUMENT_TYPE_FALLBACK_MAP ────────────────────────────────────────────────

describe('DOCUMENT_TYPE_FALLBACK_MAP', () => {
  it('maps specification to technical-specifications', () => {
    expect(DOCUMENT_TYPE_FALLBACK_MAP['specification']).toBe('technical-specifications');
  });

  it('maps api-specification to api-specifications', () => {
    expect(DOCUMENT_TYPE_FALLBACK_MAP['api-specification']).toBe('api-specifications');
  });

  it('maps business-rule to business-rules', () => {
    expect(DOCUMENT_TYPE_FALLBACK_MAP['business-rule']).toBe('business-rules');
  });

  it('maps meeting to meeting-records', () => {
    expect(DOCUMENT_TYPE_FALLBACK_MAP['meeting']).toBe('meeting-records');
  });

  it('maps policy to governance-standards', () => {
    expect(DOCUMENT_TYPE_FALLBACK_MAP['policy']).toBe('governance-standards');
  });

  it('maps index to master-document-index', () => {
    expect(DOCUMENT_TYPE_FALLBACK_MAP['index']).toBe('master-document-index');
  });

  it('maps template to templates', () => {
    expect(DOCUMENT_TYPE_FALLBACK_MAP['template']).toBe('templates');
  });

  it('maps research to research-library', () => {
    expect(DOCUMENT_TYPE_FALLBACK_MAP['research']).toBe('research-library');
  });

  it('maps decision-record to decisions', () => {
    expect(DOCUMENT_TYPE_FALLBACK_MAP['decision-record']).toBe('decisions');
  });

  it('maps release-notes to release-notes section', () => {
    expect(DOCUMENT_TYPE_FALLBACK_MAP['release-notes']).toBe('release-notes');
  });
});

// ── resolveRoute — happy paths ────────────────────────────────────────────────

describe('RepositoryRoutingService — resolveRoute (happy path)', () => {
  it('resolves route for default project with specification documentType', () => {
    const svc = makeService();
    const result = svc.resolveRoute(BASE_INPUT);
    expect(result.projectId).toBe('physical-risk-moss');
    expect(result.sectionKey).toBe('technical-specifications');
  });

  it('returns projectName in result', () => {
    const svc = makeService();
    const result = svc.resolveRoute(BASE_INPUT);
    expect(result.projectName).toBe('MOSS Lean Revenue MVP');
  });

  it('returns repositoryProvider local', () => {
    const svc = makeService();
    const result = svc.resolveRoute(BASE_INPUT);
    expect(result.repositoryProvider).toBe('local');
  });

  it('returns repositoryRoot', () => {
    const svc = makeService();
    const result = svc.resolveRoute(BASE_INPUT);
    expect(result.repositoryRoot).toBe('storage/repository/physical-risk/moss');
  });

  it('returns sectionDisplayName for resolved section', () => {
    const svc = makeService();
    const result = svc.resolveRoute(BASE_INPUT);
    expect(result.sectionDisplayName).toBe('Technical Specifications');
  });

  it('returns routingReason string', () => {
    const svc = makeService();
    const result = svc.resolveRoute(BASE_INPUT);
    expect(result.routingReason.length).toBeGreaterThan(0);
  });

  it('routingReason mentions fallback map when no rule matched', () => {
    const svc = makeService();
    const result = svc.resolveRoute(BASE_INPUT);
    expect(result.routingReason).toContain('fallback');
  });

  it('matchedRuleId is null when using fallback', () => {
    const svc = makeService();
    const result = svc.resolveRoute(BASE_INPUT);
    expect(result.matchedRuleId).toBeNull();
    expect(result.matchedRuleName).toBeNull();
  });
});

// ── destinationPath construction ──────────────────────────────────────────────

describe('RepositoryRoutingService — destinationPath', () => {
  it('builds destinationPath using repositoryRoot/sectionKey/documentType/documentCode/version/', () => {
    const svc = makeService();
    const result = svc.resolveRoute(BASE_INPUT);
    expect(result.destinationPath).toBe(
      'storage/repository/physical-risk/moss/technical-specifications/specification/MOSS-CAT-901-SPEC-001/v1.0/',
    );
  });

  it('destinationPath ends with trailing slash', () => {
    const svc = makeService();
    const result = svc.resolveRoute(BASE_INPUT);
    expect(result.destinationPath.endsWith('/')).toBe(true);
  });

  it('logicalPath prefixes provider scheme', () => {
    const svc = makeService();
    const result = svc.resolveRoute(BASE_INPUT);
    expect(result.logicalPath).toContain('local://');
  });

  it('logicalPath contains destinationPath', () => {
    const svc = makeService();
    const result = svc.resolveRoute(BASE_INPUT);
    expect(result.logicalPath).toContain(result.destinationPath);
  });
});

// ── documentType fallback resolution ─────────────────────────────────────────

describe('RepositoryRoutingService — documentType fallback map', () => {
  it('maps api-specification → api-specifications section', () => {
    const svc = makeService();
    const result = svc.resolveRoute({ ...BASE_INPUT, documentType: 'api-specification' });
    expect(result.sectionKey).toBe('api-specifications');
    expect(result.sectionDisplayName).toBe('API Specifications');
  });

  it('maps business-rule → business-rules section', () => {
    const svc = makeService();
    const result = svc.resolveRoute({ ...BASE_INPUT, documentType: 'business-rule' });
    expect(result.sectionKey).toBe('business-rules');
  });

  it('maps meeting → meeting-records section', () => {
    const svc = makeService();
    const result = svc.resolveRoute({ ...BASE_INPUT, documentType: 'meeting' });
    expect(result.sectionKey).toBe('meeting-records');
  });

  it('maps template → templates section', () => {
    const svc = makeService();
    const result = svc.resolveRoute({ ...BASE_INPUT, documentType: 'template' });
    expect(result.sectionKey).toBe('templates');
  });

  it('maps decision → decisions section', () => {
    const svc = makeService();
    const result = svc.resolveRoute({ ...BASE_INPUT, documentType: 'decision' });
    expect(result.sectionKey).toBe('decisions');
  });

  it('maps research → research-library section', () => {
    const svc = makeService();
    const result = svc.resolveRoute({ ...BASE_INPUT, documentType: 'research' });
    expect(result.sectionKey).toBe('research-library');
  });

  it('maps policy → governance-standards section', () => {
    const svc = makeService();
    const result = svc.resolveRoute({ ...BASE_INPUT, documentType: 'policy' });
    expect(result.sectionKey).toBe('governance-standards');
  });

  it('maps article → articles section', () => {
    const svc = makeService();
    const result = svc.resolveRoute({ ...BASE_INPUT, documentType: 'article' });
    expect(result.sectionKey).toBe('articles');
  });

  it('throws BadRequestException for unknown documentType with no matching rule', () => {
    const svc = makeService();
    expect(() =>
      svc.resolveRoute({ ...BASE_INPUT, documentType: 'completely-unknown-type-xyz' }),
    ).toThrow(BadRequestException);
  });

  it('error message for unknown documentType names the documentType', () => {
    const svc = makeService();
    expect(() =>
      svc.resolveRoute({ ...BASE_INPUT, documentType: 'mystery-type' }),
    ).toThrow('mystery-type');
  });
});

// ── source validation ─────────────────────────────────────────────────────────

describe('RepositoryRoutingService — sourcePlatform validation', () => {
  it('accepts allowed sourcePlatform chatgpt', () => {
    const svc = makeService();
    expect(() => svc.resolveRoute({ ...BASE_INPUT, sourcePlatform: 'chatgpt' })).not.toThrow();
  });

  it('accepts allowed sourcePlatform claude', () => {
    const svc = makeService();
    expect(() => svc.resolveRoute({ ...BASE_INPUT, sourcePlatform: 'claude' })).not.toThrow();
  });

  it('accepts microsoft-word', () => {
    const svc = makeService();
    expect(() =>
      svc.resolveRoute({ ...BASE_INPUT, sourcePlatform: 'microsoft-word' }),
    ).not.toThrow();
  });

  it('rejects disallowed sourcePlatform with BadRequestException', () => {
    const svc = makeService();
    expect(() =>
      svc.resolveRoute({ ...BASE_INPUT, sourcePlatform: 'unknown-tool' }),
    ).toThrow(BadRequestException);
  });

  it('error message names the disallowed sourcePlatform', () => {
    const svc = makeService();
    expect(() =>
      svc.resolveRoute({ ...BASE_INPUT, sourcePlatform: 'blocked-source' }),
    ).toThrow('blocked-source');
  });
});

// ── fileType validation ───────────────────────────────────────────────────────

describe('RepositoryRoutingService — fileType validation', () => {
  it('accepts allowed fileType md', () => {
    const svc = makeService();
    expect(() => svc.resolveRoute({ ...BASE_INPUT, fileType: 'md' })).not.toThrow();
  });

  it('accepts allowed fileType pdf', () => {
    const svc = makeService();
    expect(() => svc.resolveRoute({ ...BASE_INPUT, fileType: 'pdf' })).not.toThrow();
  });

  it('rejects disallowed fileType with BadRequestException', () => {
    const svc = makeService();
    expect(() =>
      svc.resolveRoute({ ...BASE_INPUT, fileType: 'exe' }),
    ).toThrow(BadRequestException);
  });

  it('error message names the disallowed fileType', () => {
    const svc = makeService();
    expect(() =>
      svc.resolveRoute({ ...BASE_INPUT, fileType: 'bat' }),
    ).toThrow('bat');
  });
});

// ── routing rules ─────────────────────────────────────────────────────────────

describe('RepositoryRoutingService — routing rules take precedence over fallback', () => {
  it('uses matching routing rule over fallback map', () => {
    const svc = makeService({
      routingRules: [
        {
          ruleId: 'rule-001',
          ruleName: 'Route ChatGPT specs to functional-specifications',
          priority: 1,
          enabled: true,
          match: { sourcePlatform: 'chatgpt', documentType: 'specification' },
          destinationSectionKey: 'functional-specifications',
        },
      ],
    });
    const result = svc.resolveRoute(BASE_INPUT);
    expect(result.sectionKey).toBe('functional-specifications');
    expect(result.matchedRuleId).toBe('rule-001');
    expect(result.matchedRuleName).toBe('Route ChatGPT specs to functional-specifications');
  });

  it('routingReason mentions rule name when rule matched', () => {
    const svc = makeService({
      routingRules: [
        {
          ruleId: 'rule-002',
          ruleName: 'API override rule',
          priority: 1,
          enabled: true,
          match: { documentType: 'specification' },
          destinationSectionKey: 'api-specifications',
        },
      ],
    });
    const result = svc.resolveRoute(BASE_INPUT);
    expect(result.routingReason).toContain('API override rule');
  });

  it('applies rules by ascending priority — lower number wins', () => {
    const svc = makeService({
      routingRules: [
        {
          ruleId: 'rule-low',
          ruleName: 'Low priority rule',
          priority: 10,
          enabled: true,
          match: { documentType: 'specification' },
          destinationSectionKey: 'research-library',
        },
        {
          ruleId: 'rule-high',
          ruleName: 'High priority rule',
          priority: 1,
          enabled: true,
          match: { documentType: 'specification' },
          destinationSectionKey: 'decisions',
        },
      ],
    });
    const result = svc.resolveRoute(BASE_INPUT);
    expect(result.sectionKey).toBe('decisions');
    expect(result.matchedRuleId).toBe('rule-high');
  });

  it('skips disabled routing rules and falls back to map', () => {
    const svc = makeService({
      routingRules: [
        {
          ruleId: 'rule-disabled',
          ruleName: 'Disabled rule',
          priority: 1,
          enabled: false,
          match: { documentType: 'specification' },
          destinationSectionKey: 'articles',
        },
      ],
    });
    const result = svc.resolveRoute(BASE_INPUT);
    expect(result.sectionKey).toBe('technical-specifications');
    expect(result.matchedRuleId).toBeNull();
  });

  it('rule with only sourcePlatform match field matches any documentType', () => {
    const svc = makeService({
      routingRules: [
        {
          ruleId: 'rule-source-only',
          ruleName: 'All ChatGPT docs to developer-packs',
          priority: 1,
          enabled: true,
          match: { sourcePlatform: 'chatgpt' },
          destinationSectionKey: 'developer-packs',
        },
      ],
    });
    const result = svc.resolveRoute({ ...BASE_INPUT, documentType: 'guide' });
    expect(result.sectionKey).toBe('developer-packs');
  });
});

// ── section validation ────────────────────────────────────────────────────────

describe('RepositoryRoutingService — section validation', () => {
  it('throws NotFoundException when rule points to non-existent section', () => {
    const svc = makeService({
      routingRules: [
        {
          ruleId: 'rule-bad',
          ruleName: 'Bad section rule',
          priority: 1,
          enabled: true,
          match: { documentType: 'specification' },
          destinationSectionKey: 'nonexistent-section-xyz',
        },
      ],
    });
    expect(() => svc.resolveRoute(BASE_INPUT)).toThrow(NotFoundException);
  });

  it('throws BadRequestException when destination section is disabled', () => {
    const sectionsWithDisabled = DEFAULT_DIRECTORY_SECTIONS.map((s) =>
      s.sectionKey === 'technical-specifications' ? { ...s, enabled: false } : { ...s },
    );
    const svc = makeService({ sections: sectionsWithDisabled });
    expect(() => svc.resolveRoute(BASE_INPUT)).toThrow(BadRequestException);
  });

  it('error message names the disabled section', () => {
    const sectionsWithDisabled = DEFAULT_DIRECTORY_SECTIONS.map((s) =>
      s.sectionKey === 'technical-specifications' ? { ...s, enabled: false } : { ...s },
    );
    const svc = makeService({ sections: sectionsWithDisabled });
    expect(() => svc.resolveRoute(BASE_INPUT)).toThrow('technical-specifications');
  });
});

// ── unknown project ───────────────────────────────────────────────────────────

describe('RepositoryRoutingService — unknown project', () => {
  it('throws NotFoundException for unknown projectId', () => {
    const svc = makeService();
    expect(() =>
      svc.resolveRoute({ ...BASE_INPUT, projectId: 'unknown-project-xyz' }),
    ).toThrow(NotFoundException);
  });
});
