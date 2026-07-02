# Audit Module

Audit logging skeleton for tracking actions across all MOSS modules.

## Module Files

| File | Purpose |
|------|---------|
| `audit.module.ts` | NestJS module — exports `AuditService` for use by other modules |
| `audit.service.ts` | `AuditService` with `log()` method — currently logs to console |

## Current Behaviour

`AuditService.log()` accepts an `AuditEvent` and writes it to the console.
Database persistence is not yet implemented.

## Planned

- Database table for audit events
- Query endpoint for audit trail retrieval
- Filter by resource type, user, and date range
