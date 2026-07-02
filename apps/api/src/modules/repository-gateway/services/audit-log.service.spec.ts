import * as fs from 'fs';
import { AuditLogService } from './audit-log.service';
import { ProjectConfig } from '../models/project-registry.model';

jest.mock('fs');
const mockFs = fs as jest.Mocked<typeof fs>;

const MOCK_PROJECT: ProjectConfig = {
  projectId: 'physical-risk-moss',
  projectName: 'MOSS Lean Revenue MVP',
  clientName: 'Physical Risk Consultancy',
  repositoryProvider: 'local',
  repositoryRoot: 'storage/repository/physical-risk/moss',
  defaultDirectoryTemplateId: 'rfp-001-standard',
  sections: [],
  routingRules: [],
  allowedSources: ['chatgpt'],
  allowedFileTypes: ['md'],
  notionConfig: { workspaceId: '', rootPageId: '', databaseIds: {}, enabled: false },
  createdAt: '2026-07-02T00:00:00.000Z',
  updatedAt: '2026-07-02T00:00:00.000Z',
};

const BASE_INPUT = {
  projectId: 'physical-risk-moss',
  eventType: 'document_received' as const,
  eventStatus: 'success' as const,
  documentId: 'MOSS-CAT-901-SPEC-001__v1.0',
  documentCode: 'MOSS-CAT-901-SPEC-001',
  documentTitle: 'Revenue Generation MVP Specification',
  documentType: 'specification',
  version: 'v1.0',
  sourcePlatform: 'chatgpt',
  fileType: 'md',
  sectionKey: 'technical-specifications',
  sectionDisplayName: 'Technical Specifications',
  actor: 'John Smith',
  storagePath: 'storage/repository/physical-risk/moss/technical-specifications/specification/MOSS-CAT-901-SPEC-001/v1.0/',
  message: 'Document received for processing',
  details: null,
};

function makeService(): AuditLogService {
  return new AuditLogService();
}

// ── path helpers ──────────────────────────────────────────────────────────────

describe('AuditLogService — path helpers', () => {
  it('getAuditLogPath returns logical JSON path', () => {
    const svc = makeService();
    expect(svc.getAuditLogPath(MOCK_PROJECT)).toBe(
      'storage/repository/physical-risk/moss/audit-log/audit-log.json',
    );
  });

  it('getMarkdownAuditLogPath returns logical MD path', () => {
    const svc = makeService();
    expect(svc.getMarkdownAuditLogPath(MOCK_PROJECT)).toBe(
      'storage/repository/physical-risk/moss/audit-log/audit-log.md',
    );
  });
});

// ── makeAuditId ───────────────────────────────────────────────────────────────

describe('AuditLogService — makeAuditId', () => {
  it('returns a readable string', () => {
    const svc = makeService();
    const id = svc.makeAuditId('document_received', 'MOSS-CAT-901-SPEC-001__v1.0');
    expect(id).toContain('document_received');
    expect(id).toContain('MOSS-CAT-901-SPEC-001__v1.0');
  });

  it('works without documentId', () => {
    const svc = makeService();
    const id = svc.makeAuditId('validation_failed', null);
    expect(id).toContain('validation_failed');
  });

  it('includes timestamp-like prefix', () => {
    const svc = makeService();
    const id = svc.makeAuditId('document_received', null);
    expect(id.length).toBeGreaterThan(10);
  });
});

// ── buildEvent ────────────────────────────────────────────────────────────────

describe('AuditLogService — buildEvent', () => {
  it('fills timestamp', () => {
    const svc = makeService();
    const event = svc.buildEvent(BASE_INPUT);
    expect(() => new Date(event.timestamp)).not.toThrow();
    expect(event.timestamp.length).toBeGreaterThan(0);
  });

  it('fills auditId', () => {
    const svc = makeService();
    const event = svc.buildEvent(BASE_INPUT);
    expect(event.auditId).toBeTruthy();
    expect(event.auditId).toContain('document_received');
  });

  it('maps eventType and eventStatus', () => {
    const svc = makeService();
    const event = svc.buildEvent(BASE_INPUT);
    expect(event.eventType).toBe('document_received');
    expect(event.eventStatus).toBe('success');
  });

  it('maps documentCode', () => {
    const svc = makeService();
    const event = svc.buildEvent(BASE_INPUT);
    expect(event.documentCode).toBe('MOSS-CAT-901-SPEC-001');
  });

  it('sets null for missing optional fields', () => {
    const svc = makeService();
    const event = svc.buildEvent({ projectId: 'p1', eventType: 'document_received', eventStatus: 'success', message: 'test' });
    expect(event.documentId).toBeNull();
    expect(event.sectionKey).toBeNull();
    expect(event.details).toBeNull();
  });
});

// ── renderMarkdownAuditLog ────────────────────────────────────────────────────

describe('AuditLogService — renderMarkdownAuditLog', () => {
  const buildAuditLog = () => {
    const svc = makeService();
    const event = svc.buildEvent(BASE_INPUT);
    return {
      projectId: MOCK_PROJECT.projectId,
      projectName: MOCK_PROJECT.projectName,
      clientName: MOCK_PROJECT.clientName,
      repositoryRoot: MOCK_PROJECT.repositoryRoot,
      lastUpdatedAt: '2026-07-02T00:00:00.000Z',
      totalEvents: 1,
      events: [event],
    };
  };

  it('contains event type', () => {
    const svc = makeService();
    const md = svc.renderMarkdownAuditLog(buildAuditLog());
    expect(md).toContain('document_received');
  });

  it('contains event status', () => {
    const svc = makeService();
    const md = svc.renderMarkdownAuditLog(buildAuditLog());
    expect(md).toContain('success');
  });

  it('contains document code', () => {
    const svc = makeService();
    const md = svc.renderMarkdownAuditLog(buildAuditLog());
    expect(md).toContain('MOSS-CAT-901-SPEC-001');
  });

  it('contains message', () => {
    const svc = makeService();
    const md = svc.renderMarkdownAuditLog(buildAuditLog());
    expect(md).toContain('Document received for processing');
  });
});

// ── getAuditLog ───────────────────────────────────────────────────────────────

describe('AuditLogService — getAuditLog', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns empty audit log when file does not exist', () => {
    mockFs.existsSync.mockReturnValue(false);
    const svc = makeService();
    const log = svc.getAuditLog(MOCK_PROJECT);
    expect(log.totalEvents).toBe(0);
    expect(log.events).toHaveLength(0);
    expect(log.projectId).toBe('physical-risk-moss');
  });

  it('returns parsed audit log when file exists', () => {
    const stored = {
      projectId: 'physical-risk-moss',
      projectName: 'MOSS Lean Revenue MVP',
      clientName: 'Physical Risk Consultancy',
      repositoryRoot: 'storage/repository/physical-risk/moss',
      lastUpdatedAt: '2026-07-02T00:00:00.000Z',
      totalEvents: 1,
      events: [{ auditId: 'test-audit-id', eventType: 'document_received' }],
    };
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(JSON.stringify(stored) as unknown as Buffer);
    const svc = makeService();
    const log = svc.getAuditLog(MOCK_PROJECT);
    expect(log.totalEvents).toBe(1);
    expect(log.events[0].auditId).toBe('test-audit-id');
  });

  it('returns empty audit log when file is corrupt JSON', () => {
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue('INVALID JSON' as unknown as Buffer);
    const svc = makeService();
    const log = svc.getAuditLog(MOCK_PROJECT);
    expect(log.totalEvents).toBe(0);
    expect(log.events).toHaveLength(0);
  });
});

// ── recordEvent ───────────────────────────────────────────────────────────────

describe('AuditLogService — recordEvent', () => {
  beforeEach(() => jest.clearAllMocks());

  const setupEmpty = () => {
    mockFs.existsSync.mockReturnValue(false);
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);
  };

  const getWrittenJson = () => {
    const call = mockFs.writeFileSync.mock.calls.find((c) =>
      String(c[0]).endsWith('audit-log.json'),
    );
    return JSON.parse(String(call![1]));
  };

  it('creates audit-log folder if missing', () => {
    setupEmpty();
    const svc = makeService();
    svc.recordEvent(MOCK_PROJECT, BASE_INPUT);
    expect(mockFs.mkdirSync).toHaveBeenCalledWith(
      expect.stringContaining('audit-log'),
      { recursive: true },
    );
  });

  it('writes audit-log.json', () => {
    setupEmpty();
    const svc = makeService();
    svc.recordEvent(MOCK_PROJECT, BASE_INPUT);
    const call = mockFs.writeFileSync.mock.calls.find((c) =>
      String(c[0]).endsWith('audit-log.json'),
    );
    expect(call).toBeDefined();
  });

  it('writes audit-log.md', () => {
    setupEmpty();
    const svc = makeService();
    svc.recordEvent(MOCK_PROJECT, BASE_INPUT);
    const call = mockFs.writeFileSync.mock.calls.find((c) =>
      String(c[0]).endsWith('audit-log.md'),
    );
    expect(call).toBeDefined();
  });

  it('appends a new audit event', () => {
    setupEmpty();
    const svc = makeService();
    svc.recordEvent(MOCK_PROJECT, BASE_INPUT);
    const written = getWrittenJson();
    expect(written.events).toHaveLength(1);
    expect(written.events[0].eventType).toBe('document_received');
  });

  it('does not overwrite existing events', () => {
    const existingLog = {
      projectId: 'physical-risk-moss',
      projectName: 'MOSS Lean Revenue MVP',
      clientName: 'Physical Risk Consultancy',
      repositoryRoot: 'storage/repository/physical-risk/moss',
      lastUpdatedAt: '2026-07-01T00:00:00.000Z',
      totalEvents: 1,
      events: [
        {
          auditId: 'existing-audit-id',
          timestamp: '2026-07-01T00:00:00.000Z',
          eventType: 'document_received',
          eventStatus: 'success',
          message: 'Existing event',
        },
      ],
    };
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(JSON.stringify(existingLog) as unknown as Buffer);
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);

    const svc = makeService();
    svc.recordEvent(MOCK_PROJECT, {
      ...BASE_INPUT,
      eventType: 'metadata_validated',
      message: 'Metadata validated',
    });

    const written = getWrittenJson();
    expect(written.events).toHaveLength(2);
    expect(written.events.some((e: { auditId: string }) => e.auditId === 'existing-audit-id')).toBe(true);
    expect(written.events.some((e: { eventType: string }) => e.eventType === 'metadata_validated')).toBe(true);
  });

  it('totalEvents is correct', () => {
    setupEmpty();
    const svc = makeService();
    svc.recordEvent(MOCK_PROJECT, BASE_INPUT);
    const written = getWrittenJson();
    expect(written.totalEvents).toBe(1);
  });

  it('events are sorted by timestamp ascending', () => {
    const existingLog = {
      projectId: 'physical-risk-moss',
      projectName: 'MOSS Lean Revenue MVP',
      clientName: 'Physical Risk Consultancy',
      repositoryRoot: 'storage/repository/physical-risk/moss',
      lastUpdatedAt: '2026-07-01T00:00:00.000Z',
      totalEvents: 1,
      events: [
        {
          auditId: 'late-event',
          timestamp: '2026-07-02T10:00:00.000Z',
          eventType: 'submission_completed',
          eventStatus: 'success',
          message: 'Late event',
        },
      ],
    };
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(JSON.stringify(existingLog) as unknown as Buffer);
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);

    const svc = makeService();
    svc.recordEvent(MOCK_PROJECT, {
      ...BASE_INPUT,
      eventType: 'document_received',
      message: 'Earlier event',
    });

    const written = getWrittenJson();
    expect(written.events).toHaveLength(2);
    expect(written.events[0].timestamp <= written.events[1].timestamp).toBe(true);
  });

  it('returns auditLogPath in result', () => {
    setupEmpty();
    const svc = makeService();
    const result = svc.recordEvent(MOCK_PROJECT, BASE_INPUT);
    expect(result.auditLogPath).toContain('audit-log.json');
    expect(result.auditLogPath).toContain('physical-risk/moss');
  });

  it('does not create folder if it already exists', () => {
    mockFs.existsSync.mockReturnValue(true);
    mockFs.readFileSync.mockReturnValue(
      JSON.stringify({
        projectId: 'physical-risk-moss',
        projectName: 'MOSS Lean Revenue MVP',
        clientName: 'Physical Risk Consultancy',
        repositoryRoot: 'storage/repository/physical-risk/moss',
        lastUpdatedAt: '2026-07-01T00:00:00.000Z',
        totalEvents: 0,
        events: [],
      }) as unknown as Buffer,
    );
    mockFs.mkdirSync.mockReturnValue(undefined);
    mockFs.writeFileSync.mockReturnValue(undefined);

    const svc = makeService();
    svc.recordEvent(MOCK_PROJECT, BASE_INPUT);
    expect(mockFs.mkdirSync).not.toHaveBeenCalled();
  });
});
