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
