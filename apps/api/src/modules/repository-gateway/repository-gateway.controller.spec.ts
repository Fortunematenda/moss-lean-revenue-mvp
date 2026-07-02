import { NotFoundException } from '@nestjs/common';
import { RepositoryGatewayController } from './repository-gateway.controller';
import { RepositoryGatewayService } from './repository-gateway.service';
import { ProjectRegistryService } from './services/project-registry.service';
import { ProjectRegistryValidationService } from './services/project-registry-validation.service';
import { MasterDocumentIndexService } from './services/master-document-index.service';
import { VersionRegisterService } from './services/version-register.service';
import { DocumentRelationshipsService } from './services/document-relationships.service';
import { AuditLogService } from './services/audit-log.service';

jest.mock('./repository-gateway.service');
jest.mock('./services/project-registry.service');
jest.mock('./services/project-registry-validation.service');
jest.mock('./services/master-document-index.service');
jest.mock('./services/version-register.service');
jest.mock('./services/document-relationships.service');
jest.mock('./services/audit-log.service');

const MOCK_PROJECT = {
  projectId: 'physical-risk-moss',
  projectName: 'MOSS Lean Revenue MVP',
  clientName: 'Physical Risk Consultancy',
  repositoryProvider: 'local' as const,
  repositoryRoot: 'storage/repository/physical-risk/moss',
  defaultDirectoryTemplateId: 'rfp-001-standard',
  sections: [],
  routingRules: [],
  allowedSources: ['chatgpt'],
  allowedFileTypes: ['md'],
  notionConfig: null,
  createdAt: '2026-07-02T00:00:00.000Z',
  updatedAt: '2026-07-02T00:00:00.000Z',
};

const MOCK_INDEX = {
  projectId: 'physical-risk-moss',
  projectName: 'MOSS Lean Revenue MVP',
  clientName: 'Physical Risk Consultancy',
  repositoryRoot: 'storage/repository/physical-risk/moss',
  lastUpdatedAt: '2026-07-02T00:00:00.000Z',
  totalDocuments: 0,
  entries: [],
};

const MOCK_REGISTER = {
  projectId: 'physical-risk-moss',
  projectName: 'MOSS Lean Revenue MVP',
  clientName: 'Physical Risk Consultancy',
  repositoryRoot: 'storage/repository/physical-risk/moss',
  lastUpdatedAt: '2026-07-02T00:00:00.000Z',
  totalDocuments: 0,
  totalVersions: 0,
  documents: [],
};

const MOCK_RELATIONSHIPS_REGISTER = {
  projectId: 'physical-risk-moss',
  projectName: 'MOSS Lean Revenue MVP',
  clientName: 'Physical Risk Consultancy',
  repositoryRoot: 'storage/repository/physical-risk/moss',
  lastUpdatedAt: '2026-07-02T00:00:00.000Z',
  totalRelationships: 2,
  relationships: [
    {
      relationshipId: 'rel-001',
      sourceDocumentCode: 'MOSS-CAT-901-SPEC-001',
      targetDocumentCode: 'MOSS-CAT-901-DEC-001',
      relationshipType: 'references',
      createdAt: '2026-07-02T00:00:00.000Z',
    },
    {
      relationshipId: 'rel-002',
      sourceDocumentCode: 'MOSS-CAT-901-SPEC-001',
      targetDocumentCode: 'MOSS-CAT-901-PL-001',
      relationshipType: 'depends_on',
      createdAt: '2026-07-02T00:00:00.000Z',
    },
  ],
};

const MOCK_AUDIT_LOG = {
  projectId: 'physical-risk-moss',
  projectName: 'MOSS Lean Revenue MVP',
  clientName: 'Physical Risk Consultancy',
  repositoryRoot: 'storage/repository/physical-risk/moss',
  lastUpdatedAt: '2026-07-02T00:00:00.000Z',
  totalEvents: 3,
  events: [
    {
      auditId: 'evt-001',
      timestamp: '2026-07-02T00:00:00.000Z',
      projectId: 'physical-risk-moss',
      eventType: 'document_received',
      eventStatus: 'success',
      documentCode: 'MOSS-CAT-901-SPEC-001',
      message: 'Document received',
    },
    {
      auditId: 'evt-002',
      timestamp: '2026-07-02T00:01:00.000Z',
      projectId: 'physical-risk-moss',
      eventType: 'document_stored',
      eventStatus: 'success',
      documentCode: 'MOSS-CAT-901-SPEC-001',
      message: 'Document stored',
    },
    {
      auditId: 'evt-003',
      timestamp: '2026-07-02T00:02:00.000Z',
      projectId: 'physical-risk-moss',
      eventType: 'validation_failed',
      eventStatus: 'failed',
      documentCode: 'MOSS-CAT-901-DEC-001',
      message: 'Validation failed',
    },
  ],
};

const MOCK_VALIDATION_RESULT = {
  valid: true,
  errors: [],
  warnings: [],
  projectCount: 1,
  validatedAt: '2026-07-02T00:00:00.000Z',
};

function makeController() {
  const gatewayService = new (RepositoryGatewayService as jest.MockedClass<typeof RepositoryGatewayService>)(
    null as never, null as never, null as never, null as never, null as never, null as never, null as never,
  );
  const registryService = new (ProjectRegistryService as jest.MockedClass<typeof ProjectRegistryService>)();
  const validationService = new (ProjectRegistryValidationService as jest.MockedClass<typeof ProjectRegistryValidationService>)(
    null as never,
  );
  const masterIndexService = new (MasterDocumentIndexService as jest.MockedClass<typeof MasterDocumentIndexService>)();
  const versionRegisterService = new (VersionRegisterService as jest.MockedClass<typeof VersionRegisterService>)();
  const relService = new (DocumentRelationshipsService as jest.MockedClass<typeof DocumentRelationshipsService>)();
  const auditService = new (AuditLogService as jest.MockedClass<typeof AuditLogService>)();

  (registryService.getAllProjects as jest.Mock).mockReturnValue([MOCK_PROJECT]);
  (validationService.validateRegistry as jest.Mock).mockReturnValue(MOCK_VALIDATION_RESULT);
  (masterIndexService.getIndex as jest.Mock).mockReturnValue(MOCK_INDEX);
  (masterIndexService.getIndexPath as jest.Mock).mockReturnValue(
    'storage/repository/physical-risk/moss/master-document-index/master-document-index.json',
  );
  (versionRegisterService.getRegister as jest.Mock).mockReturnValue(MOCK_REGISTER);
  (versionRegisterService.getRegisterPath as jest.Mock).mockReturnValue(
    'storage/repository/physical-risk/moss/version-register/version-register.json',
  );
  (relService.getRelationships as jest.Mock).mockReturnValue(MOCK_RELATIONSHIPS_REGISTER);
  (relService.getRelationshipsPath as jest.Mock).mockReturnValue(
    'storage/repository/physical-risk/moss/document-relationships/document-relationships.json',
  );
  (auditService.getAuditLog as jest.Mock).mockReturnValue(MOCK_AUDIT_LOG);
  (auditService.getAuditLogPath as jest.Mock).mockReturnValue(
    'storage/repository/physical-risk/moss/audit-log/audit-log.json',
  );

  return new RepositoryGatewayController(
    gatewayService,
    registryService,
    validationService,
    masterIndexService,
    versionRegisterService,
    relService,
    auditService,
  );
}

// ── GET governance/registry-validation ───────────────────────────────────────

describe('GET governance/registry-validation', () => {
  it('returns validation result', () => {
    const ctrl = makeController();
    const res = ctrl.validateRegistry();
    expect(res.data).toMatchObject({ valid: true });
  });

  it('message says passed when valid', () => {
    const ctrl = makeController();
    const res = ctrl.validateRegistry();
    expect(res.message).toContain('passed');
  });
});

// ── GET governance/projects ───────────────────────────────────────────────────

describe('GET governance/projects', () => {
  it('returns all projects', () => {
    const ctrl = makeController();
    const res = ctrl.getAllProjects();
    expect(res.data.projects).toHaveLength(1);
    expect(res.data.projects[0].projectId).toBe('physical-risk-moss');
  });

  it('returns projectCount', () => {
    const ctrl = makeController();
    const res = ctrl.getAllProjects();
    expect(res.data.projectCount).toBe(1);
  });

  it('success is true', () => {
    const ctrl = makeController();
    const res = ctrl.getAllProjects();
    expect(res.success).toBe(true);
  });
});

// ── GET governance/projects/:projectId ────────────────────────────────────────

describe('GET governance/projects/:projectId', () => {
  it('returns project for known projectId', () => {
    const ctrl = makeController();
    const res = ctrl.getProject('physical-risk-moss');
    expect(res.data.project.projectId).toBe('physical-risk-moss');
  });

  it('throws NotFoundException for unknown projectId', () => {
    const ctrl = makeController();
    expect(() => ctrl.getProject('unknown-project')).toThrow(NotFoundException);
  });

  it('NotFoundException message contains projectId', () => {
    const ctrl = makeController();
    try {
      ctrl.getProject('unknown-project');
    } catch (e) {
      expect((e as NotFoundException).message).toContain('unknown-project');
    }
  });
});

// ── GET governance/projects/:projectId/master-document-index ─────────────────

describe('GET governance/projects/:projectId/master-document-index', () => {
  it('returns index for valid project', () => {
    const ctrl = makeController();
    const res = ctrl.getMasterDocumentIndex('physical-risk-moss');
    expect(res.data.index).toBeDefined();
    expect(res.data.index.projectId).toBe('physical-risk-moss');
  });

  it('returns path', () => {
    const ctrl = makeController();
    const res = ctrl.getMasterDocumentIndex('physical-risk-moss');
    expect(res.data.path).toContain('master-document-index.json');
  });

  it('returns empty entries when no file exists', () => {
    const ctrl = makeController();
    const res = ctrl.getMasterDocumentIndex('physical-risk-moss');
    expect(Array.isArray(res.data.index.entries)).toBe(true);
  });

  it('throws NotFoundException for unknown project', () => {
    const ctrl = makeController();
    expect(() => ctrl.getMasterDocumentIndex('unknown-project')).toThrow(NotFoundException);
  });
});

// ── GET governance/projects/:projectId/version-register ──────────────────────

describe('GET governance/projects/:projectId/version-register', () => {
  it('returns register for valid project', () => {
    const ctrl = makeController();
    const res = ctrl.getVersionRegister('physical-risk-moss');
    expect(res.data.register).toBeDefined();
    expect(res.data.register.projectId).toBe('physical-risk-moss');
  });

  it('returns path', () => {
    const ctrl = makeController();
    const res = ctrl.getVersionRegister('physical-risk-moss');
    expect(res.data.path).toContain('version-register.json');
  });

  it('returns empty documents when no file exists', () => {
    const ctrl = makeController();
    const res = ctrl.getVersionRegister('physical-risk-moss');
    expect(Array.isArray(res.data.register.documents)).toBe(true);
  });

  it('throws NotFoundException for unknown project', () => {
    const ctrl = makeController();
    expect(() => ctrl.getVersionRegister('unknown-project')).toThrow(NotFoundException);
  });
});

// ── GET governance/projects/:projectId/document-relationships ────────────────

describe('GET governance/projects/:projectId/document-relationships', () => {
  it('returns relationships for valid project', () => {
    const ctrl = makeController();
    const res = ctrl.getDocumentRelationships('physical-risk-moss');
    expect(res.data.register.relationships).toHaveLength(2);
  });

  it('filters by sourceDocumentCode', () => {
    const ctrl = makeController();
    const res = ctrl.getDocumentRelationships('physical-risk-moss', 'MOSS-CAT-901-SPEC-001');
    expect(res.data.register.relationships.every((r: { sourceDocumentCode: string }) => r.sourceDocumentCode === 'MOSS-CAT-901-SPEC-001')).toBe(true);
  });

  it('filters by targetDocumentCode', () => {
    const ctrl = makeController();
    const res = ctrl.getDocumentRelationships('physical-risk-moss', undefined, 'MOSS-CAT-901-DEC-001');
    expect(res.data.register.relationships).toHaveLength(1);
    expect(res.data.register.relationships[0].targetDocumentCode).toBe('MOSS-CAT-901-DEC-001');
  });

  it('filters by relationshipType', () => {
    const ctrl = makeController();
    const res = ctrl.getDocumentRelationships('physical-risk-moss', undefined, undefined, 'depends_on');
    expect(res.data.register.relationships).toHaveLength(1);
    expect(res.data.register.relationships[0].relationshipType).toBe('depends_on');
  });

  it('totalRelationships reflects filter result', () => {
    const ctrl = makeController();
    const res = ctrl.getDocumentRelationships('physical-risk-moss', undefined, undefined, 'references');
    expect(res.data.totalRelationships).toBe(1);
  });

  it('throws NotFoundException for unknown project', () => {
    const ctrl = makeController();
    expect(() => ctrl.getDocumentRelationships('unknown-project')).toThrow(NotFoundException);
  });
});

// ── GET governance/projects/:projectId/audit-log ─────────────────────────────

describe('GET governance/projects/:projectId/audit-log', () => {
  it('returns audit log for valid project', () => {
    const ctrl = makeController();
    const res = ctrl.getAuditLog('physical-risk-moss');
    expect(res.data.auditLog.events).toHaveLength(3);
  });

  it('returns path', () => {
    const ctrl = makeController();
    const res = ctrl.getAuditLog('physical-risk-moss');
    expect(res.data.path).toContain('audit-log.json');
  });

  it('filters by eventType', () => {
    const ctrl = makeController();
    const res = ctrl.getAuditLog('physical-risk-moss', 'document_stored');
    expect(res.data.auditLog.events).toHaveLength(1);
    expect(res.data.auditLog.events[0].eventType).toBe('document_stored');
  });

  it('filters by eventStatus', () => {
    const ctrl = makeController();
    const res = ctrl.getAuditLog('physical-risk-moss', undefined, 'failed');
    expect(res.data.auditLog.events).toHaveLength(1);
    expect(res.data.auditLog.events[0].eventStatus).toBe('failed');
  });

  it('filters by documentCode', () => {
    const ctrl = makeController();
    const res = ctrl.getAuditLog('physical-risk-moss', undefined, undefined, 'MOSS-CAT-901-DEC-001');
    expect(res.data.auditLog.events).toHaveLength(1);
    expect(res.data.auditLog.events[0].documentCode).toBe('MOSS-CAT-901-DEC-001');
  });

  it('totalEvents reflects filter result', () => {
    const ctrl = makeController();
    const res = ctrl.getAuditLog('physical-risk-moss', 'document_received');
    expect(res.data.totalEvents).toBe(1);
  });

  it('no filters returns all events', () => {
    const ctrl = makeController();
    const res = ctrl.getAuditLog('physical-risk-moss');
    expect(res.data.totalEvents).toBe(3);
  });

  it('throws NotFoundException for unknown project', () => {
    const ctrl = makeController();
    expect(() => ctrl.getAuditLog('unknown-project')).toThrow(NotFoundException);
  });
});
