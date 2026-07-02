export type RepositoryProvider = 'local' | 'notion';

export interface DirectorySection {
  sectionKey: string;
  displayName: string;
  order: number;
  enabled: boolean;
  acceptedDocumentTypes: string[];
}

export interface RoutingRuleMatch {
  sourcePlatform?: string;
  fileType?: string;
  documentType?: string;
}

export interface RoutingRule {
  ruleId: string;
  ruleName: string;
  priority: number;
  enabled: boolean;
  match: RoutingRuleMatch;
  destinationSectionKey: string;
}

export interface NotionConfig {
  workspaceId: string;
  rootPageId: string;
  databaseIds: Record<string, string>;
  enabled: boolean;
}

export interface ProjectConfig {
  projectId: string;
  projectName: string;
  clientName: string;
  repositoryProvider: RepositoryProvider;
  repositoryRoot: string;
  defaultDirectoryTemplateId: string;
  sections: DirectorySection[];
  routingRules: RoutingRule[];
  allowedSources: string[];
  allowedFileTypes: string[];
  notionConfig: NotionConfig | null;
  createdAt: string;
  updatedAt: string;
}
