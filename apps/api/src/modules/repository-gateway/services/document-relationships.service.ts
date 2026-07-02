import * as fs from 'fs';
import * as path from 'path';
import { Injectable, Logger } from '@nestjs/common';
import { ProjectConfig } from '../models/project-registry.model';
import {
  DocumentRelationship,
  DocumentRelationshipsRegister,
  RelationshipInput,
} from '../models/document-relationships.model';
import { MasterDocumentIndex } from '../models/master-document-index.model';

const LOGICAL_PREFIX = 'storage/repository/';
const RELATIONSHIPS_FOLDER_KEY = 'document-relationships';
const RELATIONSHIPS_JSON_FILENAME = 'document-relationships.json';
const RELATIONSHIPS_MD_FILENAME = 'document-relationships.md';

function resolveRepositoryRoot(): string {
  if (process.env.REPOSITORY_STORAGE_ROOT) {
    const root = process.env.REPOSITORY_STORAGE_ROOT;
    return path.isAbsolute(root)
      ? root
      : path.resolve(process.cwd(), '../../', root);
  }
  return path.resolve(process.cwd(), '../../', 'storage/repository');
}

function logicalToAbsolute(logicalPath: string): string {
  const repositoryRoot = resolveRepositoryRoot();
  const subPath = logicalPath.startsWith(LOGICAL_PREFIX)
    ? logicalPath.slice(LOGICAL_PREFIX.length)
    : logicalPath;
  return path.resolve(repositoryRoot, subPath);
}

@Injectable()
export class DocumentRelationshipsService {
  private readonly logger = new Logger(DocumentRelationshipsService.name);

  getRelationshipsPath(projectConfig: ProjectConfig): string {
    return `${projectConfig.repositoryRoot}/${RELATIONSHIPS_FOLDER_KEY}/${RELATIONSHIPS_JSON_FILENAME}`;
  }

  getMarkdownRelationshipsPath(projectConfig: ProjectConfig): string {
    return `${projectConfig.repositoryRoot}/${RELATIONSHIPS_FOLDER_KEY}/${RELATIONSHIPS_MD_FILENAME}`;
  }

  makeRelationshipId(
    sourceDocumentId: string,
    targetDocumentCode: string,
    targetVersion: string | null | undefined,
    relationshipType: string,
  ): string {
    const targetPart = targetVersion ? `${targetDocumentCode}__${targetVersion}` : targetDocumentCode;
    return `${sourceDocumentId}::${targetPart}::${relationshipType}`;
  }

  buildRelationshipEntry(
    projectConfig: ProjectConfig,
    sourceMetadata: Record<string, unknown>,
    input: RelationshipInput,
    masterIndex: MasterDocumentIndex | null,
  ): DocumentRelationship {
    const sourceDocumentId = String(sourceMetadata['documentId'] ?? '');
    const sourceDocumentCode = String(sourceMetadata['documentCode'] ?? '');
    const sourceDocumentTitle = String(sourceMetadata['documentTitle'] ?? '');
    const sourceDocumentType = String(sourceMetadata['documentType'] ?? '');
    const sourceVersion = String(sourceMetadata['version'] ?? '');

    const targetDocumentCode = input.targetDocumentCode;
    const targetVersion = input.targetVersion ?? null;

    let targetDocumentId: string | null = null;
    let targetDocumentTitle: string | null = null;
    let targetDocumentType: string | null = null;
    let resolvedTargetVersion: string | null = targetVersion;

    if (masterIndex) {
      const targetEntry = masterIndex.entries.find((e) => {
        if (e.documentCode !== targetDocumentCode) return false;
        if (targetVersion) return e.version === targetVersion;
        return true;
      });

      if (targetEntry) {
        targetDocumentId = targetEntry.documentId;
        targetDocumentTitle = targetEntry.documentTitle;
        targetDocumentType = targetEntry.documentType;
        resolvedTargetVersion = targetEntry.version;
      }
    }

    const now = new Date().toISOString();

    return {
      relationshipId: this.makeRelationshipId(
        sourceDocumentId,
        targetDocumentCode,
        resolvedTargetVersion,
        input.relationshipType,
      ),
      projectId: String(sourceMetadata['projectId'] ?? projectConfig.projectId),
      sourceDocumentId,
      sourceDocumentCode,
      sourceDocumentTitle,
      sourceDocumentType,
      sourceVersion,
      targetDocumentId,
      targetDocumentCode,
      targetDocumentTitle,
      targetDocumentType,
      targetVersion: resolvedTargetVersion,
      relationshipType: input.relationshipType,
      relationshipLabel: input.relationshipLabel ?? null,
      relationshipReason: input.relationshipReason ?? null,
      createdAt: now,
      updatedAt: now,
    };
  }

  renderMarkdownRelationships(register: DocumentRelationshipsRegister): string {
    const lines: string[] = [
      `# Document Relationships`,
      ``,
      `**Project:** ${register.projectName}`,
      `**Client:** ${register.clientName}`,
      `**Repository Root:** ${register.repositoryRoot}`,
      `**Total Relationships:** ${register.totalRelationships}`,
      `**Last Updated:** ${register.lastUpdatedAt}`,
      ``,
      `---`,
      ``,
      `| # | Source Document | Source Version | Relationship | Target Document | Target Version |`,
      `|---|-----------------|----------------|--------------|-----------------|----------------|`,
    ];

    register.relationships.forEach((rel, i) => {
      const target = rel.targetDocumentTitle
        ? `${rel.targetDocumentCode} — ${rel.targetDocumentTitle}`
        : rel.targetDocumentCode;
      lines.push(
        `| ${i + 1} | ${rel.sourceDocumentCode} — ${rel.sourceDocumentTitle} | ${rel.sourceVersion} | \`${rel.relationshipType}\` | ${target} | ${rel.targetVersion ?? '—'} |`,
      );
    });

    lines.push(``);
    lines.push(`---`);
    lines.push(`*Generated by Repository Gateway — RFP-001 Document Relationships*`);

    return lines.join('\n');
  }

  getRelationships(projectConfig: ProjectConfig): DocumentRelationshipsRegister {
    const jsonPath = this.getRelationshipsPath(projectConfig);
    const absolutePath = logicalToAbsolute(jsonPath);

    if (!fs.existsSync(absolutePath)) {
      return {
        projectId: projectConfig.projectId,
        projectName: projectConfig.projectName,
        clientName: projectConfig.clientName,
        repositoryRoot: projectConfig.repositoryRoot,
        lastUpdatedAt: new Date().toISOString(),
        totalRelationships: 0,
        relationships: [],
      };
    }

    try {
      const raw = fs.readFileSync(absolutePath, 'utf-8');
      return JSON.parse(raw) as DocumentRelationshipsRegister;
    } catch (err) {
      this.logger.warn(
        `Could not parse document-relationships.json at ${absolutePath}: ${String(err)}`,
      );
      return {
        projectId: projectConfig.projectId,
        projectName: projectConfig.projectName,
        clientName: projectConfig.clientName,
        repositoryRoot: projectConfig.repositoryRoot,
        lastUpdatedAt: new Date().toISOString(),
        totalRelationships: 0,
        relationships: [],
      };
    }
  }

  private readMasterIndex(projectConfig: ProjectConfig): MasterDocumentIndex | null {
    const indexLogicalPath = `${projectConfig.repositoryRoot}/master-document-index/master-document-index.json`;
    const absolutePath = logicalToAbsolute(indexLogicalPath);
    if (!fs.existsSync(absolutePath)) return null;
    try {
      const raw = fs.readFileSync(absolutePath, 'utf-8');
      const parsed = JSON.parse(raw) as MasterDocumentIndex;
      if (!Array.isArray(parsed.entries)) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  updateRelationshipsForApprovedDocument(
    projectConfig: ProjectConfig,
    sourceMetadata: Record<string, unknown>,
    relationshipInputs: RelationshipInput[] | undefined,
  ): { relationshipsPath: string; markdownRelationshipsPath: string; relationshipCount: number } {
    const jsonLogicalPath = this.getRelationshipsPath(projectConfig);
    const mdLogicalPath = this.getMarkdownRelationshipsPath(projectConfig);

    const absoluteJsonPath = logicalToAbsolute(jsonLogicalPath);
    const absoluteMdPath = logicalToAbsolute(mdLogicalPath);
    const absoluteFolderPath = path.dirname(absoluteJsonPath);

    const inputs = relationshipInputs ?? [];

    if (!fs.existsSync(absoluteFolderPath)) {
      this.logger.log(`Creating document-relationships folder: ${absoluteFolderPath}`);
      fs.mkdirSync(absoluteFolderPath, { recursive: true });
    }

    const register = this.getRelationships(projectConfig);
    const masterIndex = this.readMasterIndex(projectConfig);
    let addedCount = 0;

    for (const input of inputs) {
      const entry = this.buildRelationshipEntry(projectConfig, sourceMetadata, input, masterIndex);

      const existingIdx = register.relationships.findIndex(
        (r) => r.relationshipId === entry.relationshipId,
      );

      if (existingIdx >= 0) {
        register.relationships[existingIdx] = {
          ...entry,
          createdAt: register.relationships[existingIdx].createdAt,
          updatedAt: new Date().toISOString(),
        };
        this.logger.log(`Updated existing relationship: ${entry.relationshipId}`);
      } else {
        register.relationships.push(entry);
        addedCount++;
        this.logger.log(`Added new relationship: ${entry.relationshipId}`);
      }
    }

    register.relationships.sort((a, b) => {
      const src = a.sourceDocumentCode.localeCompare(b.sourceDocumentCode);
      if (src !== 0) return src;
      const tgt = a.targetDocumentCode.localeCompare(b.targetDocumentCode);
      if (tgt !== 0) return tgt;
      return a.relationshipType.localeCompare(b.relationshipType);
    });

    register.totalRelationships = register.relationships.length;
    register.lastUpdatedAt = new Date().toISOString();

    fs.writeFileSync(absoluteJsonPath, JSON.stringify(register, null, 2), 'utf-8');
    fs.writeFileSync(absoluteMdPath, this.renderMarkdownRelationships(register), 'utf-8');

    this.logger.log(`Document Relationships written to: ${absoluteFolderPath}`);

    return {
      relationshipsPath: jsonLogicalPath,
      markdownRelationshipsPath: mdLogicalPath,
      relationshipCount: register.relationships.length,
    };
  }
}
