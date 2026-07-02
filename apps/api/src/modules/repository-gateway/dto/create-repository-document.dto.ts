import { DocumentStatus, SourcePlatform } from '../models/repository-document.model';
import { RelationshipInput } from '../models/document-relationships.model';

export class CreateRepositoryDocumentDto {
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
  storagePath?: string;
  content?: string;
  documentContent?: string;
  projectId?: string;
  fileType?: string;
  relationships?: RelationshipInput[];
}
