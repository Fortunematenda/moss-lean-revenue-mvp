import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ProjectRegistryService } from './project-registry.service';
import { ProjectConfig, RoutingRule } from '../models/project-registry.model';
import {
  RepositoryRouteInput,
  RepositoryRouteResult,
} from '../models/repository-routing.model';

export const DOCUMENT_TYPE_FALLBACK_MAP: Record<string, string> = {
  'product-architecture': 'product-architecture',
  'architecture': 'product-architecture',
  'enterprise-architecture': 'enterprise-architecture',
  'functional-specification': 'functional-specifications',
  'functional-specifications': 'functional-specifications',
  'feature-specification': 'functional-specifications',
  'requirements': 'functional-specifications',
  'technical-specification': 'technical-specifications',
  'technical-specifications': 'technical-specifications',
  'specification': 'technical-specifications',
  'technical': 'technical-specifications',
  'api-specification': 'api-specifications',
  'api-specifications': 'api-specifications',
  'api': 'api-specifications',
  'data-model': 'data-models',
  'data-models': 'data-models',
  'schema': 'data-models',
  'business-rule': 'business-rules',
  'business-rules': 'business-rules',
  'governance': 'governance-standards',
  'standard': 'governance-standards',
  'policy': 'governance-standards',
  'framework': 'governance-standards',
  'methodology': 'governance-standards',
  'procedure': 'operating-procedures',
  'sop': 'operating-procedures',
  'standard-operating-procedure': 'operating-procedures',
  'operating-procedure': 'operating-procedures',
  'developer-pack': 'developer-packs',
  'developer-guide': 'developer-packs',
  'dev-pack': 'developer-packs',
  'guide': 'developer-packs',
  'research': 'research-library',
  'research-note': 'research-library',
  'report': 'research-library',
  'marketing': 'marketing-assets',
  'asset': 'marketing-assets',
  'article': 'articles',
  'blog': 'articles',
  'template': 'templates',
  'decision': 'decisions',
  'decision-record': 'decisions',
  'meeting': 'meeting-records',
  'minutes': 'meeting-records',
  'meeting-record': 'meeting-records',
  'release-note': 'release-notes',
  'release-notes': 'release-notes',
  'version-register': 'version-register',
  'master-document-index': 'master-document-index',
  'document-index': 'master-document-index',
  'index': 'master-document-index',
  'training-material': 'developer-packs',
  'reference': 'research-library',
  'checklist': 'operating-procedures',
  'other': 'research-library',
};

@Injectable()
export class RepositoryRoutingService {
  constructor(private readonly projectRegistry: ProjectRegistryService) {}

  resolveRoute(input: RepositoryRouteInput): RepositoryRouteResult {
    const project = this.projectRegistry.findByProjectId(input.projectId);

    this.validateSource(project, input.sourcePlatform);
    this.validateFileType(project, input.fileType);

    const ruleMatch = this.matchRoutingRule(project, input);

    let sectionKey: string;
    let matchedRuleId: string | null = null;
    let matchedRuleName: string | null = null;
    let routingReason: string;

    if (ruleMatch) {
      sectionKey = ruleMatch.destinationSectionKey;
      matchedRuleId = ruleMatch.ruleId;
      matchedRuleName = ruleMatch.ruleName;
      routingReason = `Matched routing rule "${ruleMatch.ruleName}" (priority ${ruleMatch.priority})`;
    } else {
      const fallbackKey = DOCUMENT_TYPE_FALLBACK_MAP[input.documentType.toLowerCase()];
      if (!fallbackKey) {
        throw new BadRequestException(
          `Cannot resolve destination section for documentType "${input.documentType}" ` +
            `in project "${input.projectId}". ` +
            `Add a routing rule or use a recognised documentType.`,
        );
      }
      sectionKey = fallbackKey;
      routingReason = `Resolved via documentType fallback map: "${input.documentType}" → "${sectionKey}"`;
    }

    const section = project.sections.find((s) => s.sectionKey === sectionKey);

    if (!section) {
      throw new NotFoundException(
        `Destination section "${sectionKey}" not found in project "${input.projectId}".`,
      );
    }

    if (!section.enabled) {
      throw new BadRequestException(
        `Destination section "${sectionKey}" is disabled in project "${input.projectId}".`,
      );
    }

    const destinationPath = this.buildDestinationPath(
      project.repositoryRoot,
      sectionKey,
      input.documentType,
      input.documentCode,
      input.version,
    );

    const logicalPath = `${project.repositoryProvider}://${destinationPath}`;

    return {
      projectId: project.projectId,
      projectName: project.projectName,
      repositoryProvider: project.repositoryProvider,
      repositoryRoot: project.repositoryRoot,
      sectionKey,
      sectionDisplayName: section.displayName,
      destinationPath,
      logicalPath,
      matchedRuleId,
      matchedRuleName,
      routingReason,
    };
  }

  private validateSource(project: ProjectConfig, sourcePlatform: string): void {
    if (!project.allowedSources.includes(sourcePlatform)) {
      throw new BadRequestException(
        `Source platform "${sourcePlatform}" is not allowed for project "${project.projectId}". ` +
          `Allowed sources: ${project.allowedSources.join(', ')}`,
      );
    }
  }

  private validateFileType(project: ProjectConfig, fileType: string): void {
    if (!project.allowedFileTypes.includes(fileType)) {
      throw new BadRequestException(
        `File type "${fileType}" is not allowed for project "${project.projectId}". ` +
          `Allowed file types: ${project.allowedFileTypes.join(', ')}`,
      );
    }
  }

  private matchRoutingRule(
    project: ProjectConfig,
    input: RepositoryRouteInput,
  ): RoutingRule | null {
    const enabledRules = project.routingRules
      .filter((r) => r.enabled)
      .sort((a, b) => a.priority - b.priority);

    for (const rule of enabledRules) {
      if (this.ruleMatches(rule, input)) {
        return rule;
      }
    }
    return null;
  }

  private ruleMatches(rule: RoutingRule, input: RepositoryRouteInput): boolean {
    const { match } = rule;
    if (match.sourcePlatform && match.sourcePlatform !== input.sourcePlatform) return false;
    if (match.fileType && match.fileType !== input.fileType) return false;
    if (match.documentType && match.documentType !== input.documentType) return false;
    return true;
  }

  private buildDestinationPath(
    repositoryRoot: string,
    sectionKey: string,
    documentType: string,
    documentCode: string,
    version: string,
  ): string {
    const parts = [repositoryRoot, sectionKey, documentType, documentCode, version];
    return parts.join('/') + '/';
  }
}
