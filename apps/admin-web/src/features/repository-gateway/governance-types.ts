export interface DirectorySection {
  sectionKey: string;
  displayName: string;
  order: number;
  enabled: boolean;
  acceptedDocumentTypes: string[];
}

export interface ProjectConfig {
  projectId: string;
  projectName: string;
  clientName: string;
  repositoryProvider: string;
  repositoryRoot: string;
  defaultDirectoryTemplateId: string;
  sections: DirectorySection[];
  routingRules: unknown[];
  allowedSources: string[];
  allowedFileTypes: string[];
  notionConfig: { enabled: boolean } | null;
  createdAt: string;
  updatedAt: string;
}

export interface ValidationIssue {
  severity: 'error' | 'warning';
  code: string;
  message: string;
  projectId: string | null;
  field: string | null;
  sectionKey: string | null;
  ruleId: string | null;
}

export interface RegistryValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  projectCount: number;
  validatedAt: string;
}

export interface MasterDocumentIndexEntry {
  documentId: string;
  documentCode: string;
  documentTitle: string;
  documentType: string;
  version: string;
  status: string;
  projectId: string;
  fileType: string | null;
  sourcePlatform: string;
  sectionKey: string | null;
  sectionDisplayName: string | null;
  storagePath: string;
  repositoryProvider: string | null;
  routingReason: string | null;
  tags: string[];
  summary: string;
  createdBy: string;
  approvedBy: string | null;
  dateCreated: string;
  dateApproved: string | null;
  indexedAt: string;
}

export interface MasterDocumentIndex {
  projectId: string;
  projectName: string;
  clientName: string;
  repositoryRoot: string;
  lastUpdatedAt: string;
  totalDocuments: number;
  entries: MasterDocumentIndexEntry[];
}

export interface VersionRegisterEntry {
  documentId: string;
  version: string;
  status: string;
  storagePath: string;
  indexedAt: string;
}

export interface VersionRegisterDocument {
  documentCode: string;
  documentTitle: string;
  documentType: string;
  latestVersion: string;
  latestStatus: string;
  latestDocumentId: string;
  latestStoragePath: string;
  totalVersions: number;
  versions: VersionRegisterEntry[];
}

export interface VersionRegister {
  projectId: string;
  projectName: string;
  clientName: string;
  repositoryRoot: string;
  lastUpdatedAt: string;
  totalDocuments: number;
  totalVersions: number;
  documents: VersionRegisterDocument[];
}

export interface DocumentRelationship {
  relationshipId: string;
  sourceDocumentCode: string;
  sourceDocumentId: string;
  sourceVersion: string;
  targetDocumentCode: string;
  targetDocumentId: string | null;
  targetVersion: string;
  targetDocumentTitle: string | null;
  targetSectionKey: string | null;
  targetStoragePath: string | null;
  relationshipType: string;
  relationshipLabel: string | null;
  relationshipReason: string | null;
  createdAt: string;
}

export interface DocumentRelationshipsRegister {
  projectId: string;
  projectName: string;
  clientName: string;
  repositoryRoot: string;
  lastUpdatedAt: string;
  totalRelationships: number;
  relationships: DocumentRelationship[];
}

export interface AuditEvent {
  auditId: string;
  timestamp: string;
  projectId: string;
  eventType: string;
  eventStatus: string;
  documentId: string | null;
  documentCode: string | null;
  documentTitle: string | null;
  version: string | null;
  sectionKey: string | null;
  actor: string | null;
  message: string;
  details: Record<string, unknown> | null;
}

export interface AuditLog {
  projectId: string;
  projectName: string;
  clientName: string;
  repositoryRoot: string;
  lastUpdatedAt: string;
  totalEvents: number;
  events: AuditEvent[];
}
