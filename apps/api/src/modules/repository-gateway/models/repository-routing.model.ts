import { RepositoryProvider } from './project-registry.model';

export interface RepositoryRouteInput {
  projectId: string;
  sourcePlatform: string;
  fileType: string;
  documentType: string;
  documentCode: string;
  version: string;
  title: string;
  metadata?: Record<string, unknown>;
}

export interface RepositoryRouteResult {
  projectId: string;
  projectName: string;
  repositoryProvider: RepositoryProvider;
  repositoryRoot: string;
  sectionKey: string;
  sectionDisplayName: string;
  destinationPath: string;
  logicalPath: string;
  matchedRuleId: string | null;
  matchedRuleName: string | null;
  routingReason: string;
}
