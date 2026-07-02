import { Injectable } from '@nestjs/common';
import { ProjectConfig } from '../models/project-registry.model';
import { ProjectRegistryService } from './project-registry.service';
import {
  ProjectRegistryValidationIssue,
  ProjectRegistryValidationResult,
} from '../models/project-registry-validation.model';

const VALID_PROVIDERS = ['local', 'notion'];
const RECOMMENDED_SOURCES = ['chatgpt', 'claude', 'gemini', 'microsoft-word', 'local-folder', 'website-workflow', 'manual'];
const REQUIRED_SYSTEM_SECTIONS = ['master-document-index', 'version-register'];

function err(
  code: string,
  message: string,
  projectId: string | null = null,
  field: string | null = null,
  sectionKey: string | null = null,
  ruleId: string | null = null,
): ProjectRegistryValidationIssue {
  return { severity: 'error', code, message, projectId, field, sectionKey, ruleId };
}

function warn(
  code: string,
  message: string,
  projectId: string | null = null,
  field: string | null = null,
  sectionKey: string | null = null,
  ruleId: string | null = null,
): ProjectRegistryValidationIssue {
  return { severity: 'warning', code, message, projectId, field, sectionKey, ruleId };
}

@Injectable()
export class ProjectRegistryValidationService {
  constructor(private readonly projectRegistry: ProjectRegistryService) {}

  validateAllowedSources(project: ProjectConfig): ProjectRegistryValidationIssue[] {
    const issues: ProjectRegistryValidationIssue[] = [];
    const pid = project.projectId || null;
    const sources = project.allowedSources;

    if (!Array.isArray(sources) || sources.length === 0) {
      issues.push(err('EMPTY_ALLOWED_SOURCES', `Project "${pid}" has no allowedSources defined.`, pid, 'allowedSources'));
      return issues;
    }

    const seen = new Set<string>();
    for (const src of sources) {
      if (typeof src !== 'string' || src.trim() === '') {
        issues.push(err('BLANK_ALLOWED_SOURCE', `Project "${pid}" has a blank or non-string entry in allowedSources.`, pid, 'allowedSources'));
        continue;
      }
      if (seen.has(src)) {
        issues.push(err('DUPLICATE_ALLOWED_SOURCE', `Project "${pid}" has duplicate allowedSource: "${src}".`, pid, 'allowedSources'));
      }
      seen.add(src);
    }

    const hasRecommended = RECOMMENDED_SOURCES.some((r) => sources.includes(r));
    if (!hasRecommended) {
      issues.push(warn('NO_RECOMMENDED_SOURCE', `Project "${pid}" has no recommended sources (${RECOMMENDED_SOURCES.join(', ')}). This may indicate a misconfiguration.`, pid, 'allowedSources'));
    }

    return issues;
  }

  validateAllowedFileTypes(project: ProjectConfig): ProjectRegistryValidationIssue[] {
    const issues: ProjectRegistryValidationIssue[] = [];
    const pid = project.projectId || null;
    const types = project.allowedFileTypes;

    if (!Array.isArray(types) || types.length === 0) {
      issues.push(err('EMPTY_ALLOWED_FILE_TYPES', `Project "${pid}" has no allowedFileTypes defined.`, pid, 'allowedFileTypes'));
      return issues;
    }

    const seen = new Set<string>();
    for (const ft of types) {
      if (typeof ft !== 'string' || ft.trim() === '') {
        issues.push(err('BLANK_ALLOWED_FILE_TYPE', `Project "${pid}" has a blank or non-string entry in allowedFileTypes.`, pid, 'allowedFileTypes'));
        continue;
      }
      if (ft.startsWith('.')) {
        issues.push(err('FILE_TYPE_HAS_LEADING_DOT', `Project "${pid}" allowedFileType "${ft}" must not include a leading dot.`, pid, 'allowedFileTypes'));
      }
      if (seen.has(ft)) {
        issues.push(err('DUPLICATE_ALLOWED_FILE_TYPE', `Project "${pid}" has duplicate allowedFileType: "${ft}".`, pid, 'allowedFileTypes'));
      }
      seen.add(ft);
    }

    if (!types.includes('md')) {
      issues.push(warn('MD_NOT_ALLOWED', `Project "${pid}" does not include "md" in allowedFileTypes. Markdown is the default file type.`, pid, 'allowedFileTypes'));
    }

    return issues;
  }

  validateDirectorySections(project: ProjectConfig): ProjectRegistryValidationIssue[] {
    const issues: ProjectRegistryValidationIssue[] = [];
    const pid = project.projectId || null;
    const sections = project.sections;

    if (!Array.isArray(sections) || sections.length === 0) {
      issues.push(err('EMPTY_SECTIONS', `Project "${pid}" has no sections defined.`, pid, 'sections'));
      return issues;
    }

    const seenKeys = new Set<string>();
    const seenOrders = new Set<number>();

    for (const section of sections) {
      const key = section.sectionKey || null;

      if (!section.sectionKey || section.sectionKey.trim() === '') {
        issues.push(err('MISSING_SECTION_KEY', `Project "${pid}" has a section with no sectionKey.`, pid, 'sectionKey', key));
        continue;
      }
      if (!section.displayName || section.displayName.trim() === '') {
        issues.push(err('MISSING_SECTION_DISPLAY_NAME', `Project "${pid}" section "${key}" is missing displayName.`, pid, 'displayName', key));
      }
      if (typeof section.order !== 'number' || section.order <= 0 || !Number.isInteger(section.order)) {
        issues.push(err('INVALID_SECTION_ORDER', `Project "${pid}" section "${key}" has an invalid order (must be a positive integer).`, pid, 'order', key));
      } else if (seenOrders.has(section.order)) {
        issues.push(err('DUPLICATE_SECTION_ORDER', `Project "${pid}" has duplicate section order ${section.order} on section "${key}".`, pid, 'order', key));
      } else {
        seenOrders.add(section.order);
      }
      if (!Array.isArray(section.acceptedDocumentTypes)) {
        issues.push(err('INVALID_ACCEPTED_DOCUMENT_TYPES', `Project "${pid}" section "${key}" acceptedDocumentTypes must be an array.`, pid, 'acceptedDocumentTypes', key));
      }
      if (seenKeys.has(section.sectionKey)) {
        issues.push(err('DUPLICATE_SECTION_KEY', `Project "${pid}" has duplicate sectionKey: "${key}".`, pid, 'sectionKey', key));
      } else {
        seenKeys.add(section.sectionKey);
      }
      if (section.enabled === false) {
        issues.push(warn('DISABLED_SECTION', `Project "${pid}" section "${key}" is disabled.`, pid, 'enabled', key));
      }
    }

    for (const required of REQUIRED_SYSTEM_SECTIONS) {
      if (!sections.some((s) => s.sectionKey === required)) {
        issues.push(err('MISSING_REQUIRED_SYSTEM_SECTION', `Project "${pid}" is missing required system section: "${required}".`, pid, 'sections', required));
      }
    }

    return issues;
  }

  validateRoutingRules(project: ProjectConfig): ProjectRegistryValidationIssue[] {
    const issues: ProjectRegistryValidationIssue[] = [];
    const pid = project.projectId || null;
    const rules = project.routingRules;
    const sectionKeys = new Set((project.sections ?? []).map((s) => s.sectionKey));
    const enabledSectionKeys = new Set(
      (project.sections ?? []).filter((s) => s.enabled !== false).map((s) => s.sectionKey),
    );
    const allowedSources = new Set(project.allowedSources ?? []);
    const allowedFileTypes = new Set(project.allowedFileTypes ?? []);

    if (!Array.isArray(rules)) {
      return issues;
    }

    const seenRuleIds = new Set<string>();
    const seenPriorities = new Set<number>();

    for (const rule of rules) {
      const rid = rule.ruleId || null;

      if (!rule.ruleId || rule.ruleId.trim() === '') {
        issues.push(err('MISSING_RULE_ID', `Project "${pid}" has a routing rule with no ruleId.`, pid, 'ruleId', null, rid));
        continue;
      }
      if (!rule.ruleName || rule.ruleName.trim() === '') {
        issues.push(err('MISSING_RULE_NAME', `Project "${pid}" routing rule "${rid}" is missing ruleName.`, pid, 'ruleName', null, rid));
      }
      if (typeof rule.priority !== 'number' || rule.priority <= 0 || !Number.isInteger(rule.priority)) {
        issues.push(err('INVALID_RULE_PRIORITY', `Project "${pid}" routing rule "${rid}" has invalid priority (must be a positive integer).`, pid, 'priority', null, rid));
      } else if (seenPriorities.has(rule.priority)) {
        issues.push(warn('DUPLICATE_RULE_PRIORITY', `Project "${pid}" routing rule "${rid}" has duplicate priority ${rule.priority}.`, pid, 'priority', null, rid));
      } else {
        seenPriorities.add(rule.priority);
      }
      if (!rule.destinationSectionKey || rule.destinationSectionKey.trim() === '') {
        issues.push(err('MISSING_DESTINATION_SECTION_KEY', `Project "${pid}" routing rule "${rid}" is missing destinationSectionKey.`, pid, 'destinationSectionKey', null, rid));
      } else if (!sectionKeys.has(rule.destinationSectionKey)) {
        issues.push(err('UNKNOWN_DESTINATION_SECTION', `Project "${pid}" routing rule "${rid}" destinationSectionKey "${rule.destinationSectionKey}" does not match any section.`, pid, 'destinationSectionKey', rule.destinationSectionKey, rid));
      } else if (!enabledSectionKeys.has(rule.destinationSectionKey)) {
        issues.push(err('DESTINATION_SECTION_DISABLED', `Project "${pid}" routing rule "${rid}" destinationSectionKey "${rule.destinationSectionKey}" is disabled.`, pid, 'destinationSectionKey', rule.destinationSectionKey, rid));
      }
      if (seenRuleIds.has(rule.ruleId)) {
        issues.push(err('DUPLICATE_RULE_ID', `Project "${pid}" has duplicate routing ruleId: "${rid}".`, pid, 'ruleId', null, rid));
      } else {
        seenRuleIds.add(rule.ruleId);
      }

      const match = rule.match;
      if (!match || (match.sourcePlatform == null && match.fileType == null && match.documentType == null)) {
        issues.push(err('EMPTY_RULE_MATCH', `Project "${pid}" routing rule "${rid}" match must include at least one of: sourcePlatform, fileType, documentType.`, pid, 'match', null, rid));
      } else {
        if (match.sourcePlatform != null && !allowedSources.has(match.sourcePlatform)) {
          issues.push(err('RULE_SOURCE_NOT_ALLOWED', `Project "${pid}" routing rule "${rid}" match.sourcePlatform "${match.sourcePlatform}" is not in allowedSources.`, pid, 'match.sourcePlatform', null, rid));
        }
        if (match.fileType != null && !allowedFileTypes.has(match.fileType)) {
          issues.push(err('RULE_FILE_TYPE_NOT_ALLOWED', `Project "${pid}" routing rule "${rid}" match.fileType "${match.fileType}" is not in allowedFileTypes.`, pid, 'match.fileType', null, rid));
        }
      }
    }

    return issues;
  }

  validateProject(project: ProjectConfig): ProjectRegistryValidationIssue[] {
    const issues: ProjectRegistryValidationIssue[] = [];
    const pid = project.projectId || null;

    if (!project.projectId || project.projectId.trim() === '') {
      issues.push(err('MISSING_PROJECT_ID', 'A project is missing projectId.', null, 'projectId'));
    }
    if (!project.projectName || project.projectName.trim() === '') {
      issues.push(err('MISSING_PROJECT_NAME', `Project "${pid}" is missing projectName.`, pid, 'projectName'));
    }
    if (!project.clientName || project.clientName.trim() === '') {
      issues.push(err('MISSING_CLIENT_NAME', `Project "${pid}" is missing clientName.`, pid, 'clientName'));
    }
    if (!VALID_PROVIDERS.includes(project.repositoryProvider)) {
      issues.push(err('INVALID_REPOSITORY_PROVIDER', `Project "${pid}" repositoryProvider "${project.repositoryProvider}" is invalid. Must be one of: ${VALID_PROVIDERS.join(', ')}.`, pid, 'repositoryProvider'));
    }
    if (!project.repositoryRoot || project.repositoryRoot.trim() === '') {
      issues.push(err('MISSING_REPOSITORY_ROOT', `Project "${pid}" is missing repositoryRoot.`, pid, 'repositoryRoot'));
    }
    if (!project.defaultDirectoryTemplateId || project.defaultDirectoryTemplateId.trim() === '') {
      issues.push(err('MISSING_DEFAULT_TEMPLATE_ID', `Project "${pid}" is missing defaultDirectoryTemplateId.`, pid, 'defaultDirectoryTemplateId'));
    }

    issues.push(...this.validateDirectorySections(project));
    issues.push(...this.validateAllowedSources(project));
    issues.push(...this.validateAllowedFileTypes(project));
    issues.push(...this.validateRoutingRules(project));

    return issues;
  }

  validateRegistry(): ProjectRegistryValidationResult {
    const projects = this.projectRegistry.findAll();
    const allIssues: ProjectRegistryValidationIssue[] = [];

    for (const project of projects) {
      allIssues.push(...this.validateProject(project));
    }

    const errors = allIssues.filter((i) => i.severity === 'error');
    const warnings = allIssues.filter((i) => i.severity === 'warning');

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      projectCount: projects.length,
      validatedAt: new Date().toISOString(),
    };
  }
}
