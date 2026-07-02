export type DocumentStatus = 'draft' | 'review' | 'approved' | 'archived';

export type SourcePlatform = 'chatgpt' | 'claude' | 'gemini' | 'manual' | 'other';

export function generateDocumentId(documentCode: string, version: string): string {
  return `${documentCode}__${version}`;
}

export interface DocumentMetadata {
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
  documentContent?: string;
}

export interface RepositoryDocument {
  id: string;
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
  storagePath: string | null;
  content: string | null;
  createdAt: string;
  updatedAt: string;
}
