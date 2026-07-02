export interface VersionRegisterEntry {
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
  summary: string;
  createdBy: string;
  approvedBy: string | null;
  dateCreated: string;
  dateApproved: string | null;
  registeredAt: string;
}

export interface VersionRegisterDocument {
  documentCode: string;
  documentTitle: string;
  documentType: string;
  projectId: string;
  sectionKey: string | null;
  sectionDisplayName: string | null;
  latestVersion: string;
  latestDocumentId: string;
  latestStatus: string;
  latestStoragePath: string;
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
