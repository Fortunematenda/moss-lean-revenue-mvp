import { DocumentStatus } from '../models/repository-document.model';

export class UpdateRepositoryDocumentDto {
  documentTitle?: string;
  projectName?: string;
  clientName?: string;
  moduleName?: string;
  subModuleName?: string;
  chapterName?: string;
  status?: DocumentStatus;
  approvedBy?: string;
  dateApproved?: string;
  tags?: string[];
  summary?: string;
  content?: string;
}
