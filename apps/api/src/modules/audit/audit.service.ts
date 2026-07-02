import { Injectable } from '@nestjs/common';

export interface AuditEvent {
  action: string;
  resourceType: string;
  resourceId: string;
  performedBy: string;
  timestamp: string;
  details?: Record<string, unknown>;
}

@Injectable()
export class AuditService {
  log(event: Omit<AuditEvent, 'timestamp'>): void {
    const auditEvent: AuditEvent = {
      ...event,
      timestamp: new Date().toISOString(),
    };

    // TODO: Persist audit event to database (not yet implemented)
    console.log('[AUDIT]', JSON.stringify(auditEvent));
  }
}
