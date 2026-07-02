export type DocumentStatus = 'draft' | 'review' | 'approved' | 'archived';

export type SourcePlatform = 'chatgpt' | 'claude' | 'gemini' | 'manual' | 'other';

export interface CreateRepositoryDocumentPayload {
  documentTitle: string;
  documentCode: string;
  projectName: string;
  clientName: string;
  moduleCode: string;
  moduleName: string;
  subModuleCode: string;
  subModuleName: string;
  chapterCode: string;
  chapterName: string;
  documentType: string;
  version: string;
  status: DocumentStatus;
  sourcePlatform: SourcePlatform;
  createdBy: string;
  approvedBy?: string;
  dateCreated: string;
  dateApproved?: string;
  tags: string[];
  summary: string;
  documentContent?: string;
}

export interface RepositoryDocumentMetadata {
  documentId: string;
  documentTitle: string;
  documentCode: string;
  projectName: string;
  clientName: string;
  moduleCode: string;
  moduleName: string;
  subModuleCode: string;
  subModuleName: string;
  chapterCode: string;
  chapterName: string;
  documentType: string;
  version: string;
  status: DocumentStatus;
  sourcePlatform: SourcePlatform;
  createdBy: string;
  approvedBy: string | null;
  dateCreated: string;
  dateApproved: string | null;
  tags: string[];
  summary: string;
  storagePath: string;
  createdAt: string;
}

export interface RepositoryDocumentDetail extends RepositoryDocumentMetadata {
  documentContent?: string;
}

export interface DocumentFilterParams {
  documentCode?: string;
  documentTitle?: string;
  moduleCode?: string;
  documentType?: string;
  version?: string;
  sourcePlatform?: string;
  tag?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface CreateDocumentResponse {
  message: string;
  document: RepositoryDocumentMetadata & { documentId?: string };
  storedFiles?: { documentPath: string; metadataPath: string };
}

export interface ListDocumentsResponse {
  message: string;
  total: number;
  documents: RepositoryDocumentMetadata[];
}

export interface GetDocumentResponse {
  message: string;
  document: RepositoryDocumentDetail;
}
