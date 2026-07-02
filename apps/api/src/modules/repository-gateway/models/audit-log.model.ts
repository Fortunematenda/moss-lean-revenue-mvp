export type AuditEventType =
  | 'document_received'
  | 'metadata_validated'
  | 'route_resolved'
  | 'document_stored'
  | 'master_index_updated'
  | 'version_register_updated'
  | 'relationships_updated'
  | 'draft_or_review_skipped_storage'
  | 'duplicate_conflict'
  | 'validation_failed'
  | 'routing_failed'
  | 'storage_failed'
  | 'master_index_failed'
  | 'version_register_failed'
  | 'relationships_failed'
  | 'submission_completed';

export type AuditEventStatus = 'success' | 'failed' | 'skipped';

export interface AuditLogEvent {
  auditId: string;
  timestamp: string;
  projectId: string;
  eventType: AuditEventType;
  eventStatus: AuditEventStatus;
  documentId: string | null;
  documentCode: string | null;
  documentTitle: string | null;
  documentType: string | null;
  version: string | null;
  sourcePlatform: string | null;
  fileType: string | null;
  sectionKey: string | null;
  sectionDisplayName: string | null;
  actor: string | null;
  storagePath: string | null;
  message: string;
  details: string | null;
}

export interface AuditLog {
  projectId: string;
  projectName: string;
  clientName: string;
  repositoryRoot: string;
  lastUpdatedAt: string;
  totalEvents: number;
  events: AuditLogEvent[];
}
