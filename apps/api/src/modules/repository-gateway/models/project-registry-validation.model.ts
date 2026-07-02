export type ValidationIssueSeverity = 'error' | 'warning';

export interface ProjectRegistryValidationIssue {
  severity: ValidationIssueSeverity;
  code: string;
  message: string;
  projectId: string | null;
  field: string | null;
  sectionKey: string | null;
  ruleId: string | null;
}

export interface ProjectRegistryValidationResult {
  valid: boolean;
  errors: ProjectRegistryValidationIssue[];
  warnings: ProjectRegistryValidationIssue[];
  projectCount: number;
  validatedAt: string;
}
