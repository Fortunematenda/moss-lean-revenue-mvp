import type {
  ApiResponse,
  CreateDocumentResponse,
  CreateRepositoryDocumentPayload,
  DocumentFilterParams,
  GetDocumentResponse,
  ListDocumentsResponse,
} from '@/features/repository-gateway/types';
import type {
  AuditLog,
  DocumentRelationshipsRegister,
  MasterDocumentIndex,
  ProjectConfig,
  RegistryValidationResult,
  VersionRegister,
} from '@/features/repository-gateway/governance-types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    ...init,
  });
  const json = (await res.json()) as ApiResponse<T>;
  if (!res.ok) {
    const msg =
      (json as unknown as { message?: string; error?: string }).message ??
      (json as unknown as { error?: string }).error ??
      `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return (json.data ?? json) as T;
}

export async function checkApiHealth(): Promise<{ status: string }> {
  try {
    const result = await apiFetch<{ status: string }>('/health');
    return result;
  } catch {
    throw new Error('API offline');
  }
}

export async function checkGatewayHealth(): Promise<{ status: string }> {
  return apiFetch<{ status: string }>('/repository-gateway/health');
}

export async function createRepositoryDocument(
  payload: CreateRepositoryDocumentPayload,
): Promise<ApiResponse<CreateDocumentResponse>> {
  const res = await fetch(`${API_BASE}/repository-gateway/documents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) {
    throw { status: res.status, body: json };
  }
  return json as ApiResponse<CreateDocumentResponse>;
}

export async function listRepositoryDocuments(
  filters?: DocumentFilterParams,
): Promise<ApiResponse<ListDocumentsResponse>> {
  const params = new URLSearchParams();
  if (filters) {
    (Object.keys(filters) as (keyof DocumentFilterParams)[]).forEach((key) => {
      const val = filters[key];
      if (val) params.set(key, val);
    });
  }
  const qs = params.toString() ? `?${params.toString()}` : '';
  const res = await fetch(`${API_BASE}/repository-gateway/documents${qs}`, {
    headers: { Accept: 'application/json' },
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? `HTTP ${res.status}`);
  return json as ApiResponse<ListDocumentsResponse>;
}

export async function getRepositoryDocument(
  documentId: string,
  includeContent = false,
): Promise<ApiResponse<GetDocumentResponse>> {
  const qs = includeContent ? '?includeContent=true' : '';
  const res = await fetch(
    `${API_BASE}/repository-gateway/documents/${encodeURIComponent(documentId)}${qs}`,
    { headers: { Accept: 'application/json' } },
  );
  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? json.error ?? `HTTP ${res.status}`);
  return json as ApiResponse<GetDocumentResponse>;
}

const GW = `${API_BASE}/repository-gateway`;

export async function getGovernanceProjects(): Promise<{ projects: ProjectConfig[]; projectCount: number }> {
  return apiFetch<{ projects: ProjectConfig[]; projectCount: number }>('/repository-gateway/governance/projects');
}

export async function getRegistryValidation(): Promise<RegistryValidationResult> {
  return apiFetch<RegistryValidationResult>('/repository-gateway/governance/registry-validation');
}

export async function getMasterDocumentIndex(projectId: string): Promise<{ index: MasterDocumentIndex; path: string }> {
  return apiFetch<{ index: MasterDocumentIndex; path: string }>(
    `/repository-gateway/governance/projects/${encodeURIComponent(projectId)}/master-document-index`,
  );
}

export async function getVersionRegister(projectId: string): Promise<{ register: VersionRegister; path: string }> {
  return apiFetch<{ register: VersionRegister; path: string }>(
    `/repository-gateway/governance/projects/${encodeURIComponent(projectId)}/version-register`,
  );
}

export async function getDocumentRelationships(
  projectId: string,
  filters?: { sourceDocumentCode?: string; targetDocumentCode?: string; relationshipType?: string },
): Promise<{ register: DocumentRelationshipsRegister; path: string; totalRelationships: number }> {
  const params = new URLSearchParams();
  if (filters?.sourceDocumentCode) params.set('sourceDocumentCode', filters.sourceDocumentCode);
  if (filters?.targetDocumentCode) params.set('targetDocumentCode', filters.targetDocumentCode);
  if (filters?.relationshipType) params.set('relationshipType', filters.relationshipType);
  const qs = params.toString() ? `?${params.toString()}` : '';
  return apiFetch<{ register: DocumentRelationshipsRegister; path: string; totalRelationships: number }>(
    `/repository-gateway/governance/projects/${encodeURIComponent(projectId)}/document-relationships${qs}`,
  );
}

export async function getAuditLog(
  projectId: string,
  filters?: { eventType?: string; eventStatus?: string; documentCode?: string },
): Promise<{ auditLog: AuditLog; path: string; totalEvents: number }> {
  const params = new URLSearchParams();
  if (filters?.eventType) params.set('eventType', filters.eventType);
  if (filters?.eventStatus) params.set('eventStatus', filters.eventStatus);
  if (filters?.documentCode) params.set('documentCode', filters.documentCode);
  const qs = params.toString() ? `?${params.toString()}` : '';
  return apiFetch<{ auditLog: AuditLog; path: string; totalEvents: number }>(
    `/repository-gateway/governance/projects/${encodeURIComponent(projectId)}/audit-log${qs}`,
  );
}

export { GW };
