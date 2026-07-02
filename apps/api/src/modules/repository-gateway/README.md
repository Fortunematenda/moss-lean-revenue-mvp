# Repository Gateway Module

The first custom module — MOSS Repository Gateway v1.

## Purpose

Allows approved-only project documents to be captured, classified, versioned, and stored into a predefined repository folder structure.

## Module Files

| File | Purpose |
|------|---------|
| `repository-gateway.module.ts` | NestJS module — registers controller and service |
| `repository-gateway.controller.ts` | HTTP endpoints for document operations |
| `repository-gateway.service.ts` | Business logic — placeholder implementations |
| `dto/create-repository-document.dto.ts` | DTO for creating a new document |
| `dto/update-repository-document.dto.ts` | DTO for updating a document |
| `models/repository-document.model.ts` | TypeScript types: `RepositoryDocument`, `DocumentStatus`, `SourcePlatform` |
| `validators/repository-document.validator.ts` | Field validation and `storagePath` generation logic |

## Endpoints (v1 skeleton)

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/repository-gateway/health` | Module health check |
| `POST` | `/api/repository-gateway/documents` | Create/submit a document |
| `GET` | `/api/repository-gateway/documents` | List documents |
| `GET` | `/api/repository-gateway/documents/:id` | Get document by ID |
| `PUT` | `/api/repository-gateway/documents/:id` | Update a document |

## Not Yet Implemented

- Real file system storage
- Database persistence
- Authentication / authorisation
- Search and filtering
- Audit event persistence
