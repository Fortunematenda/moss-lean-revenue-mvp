import * as fs from 'fs';
import * as path from 'path';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import {
  ProjectConfig,
  DirectorySection,
} from '../models/project-registry.model';

export const DEFAULT_PROJECT_ID = 'physical-risk-moss';

interface ProjectRegistryFile {
  projects: ProjectConfig[];
}

function resolveRegistryPath(): string {
  if (process.env.PROJECT_REGISTRY_PATH) {
    const p = process.env.PROJECT_REGISTRY_PATH;
    return path.isAbsolute(p) ? p : path.resolve(process.cwd(), '../../', p);
  }
  return path.resolve(process.cwd(), '../../', 'storage/project-registry.json');
}

@Injectable()
export class ProjectRegistryService {
  private readonly logger = new Logger(ProjectRegistryService.name);
  private cache: ProjectConfig[] | null = null;

  private load(): ProjectConfig[] {
    if (this.cache) return this.cache;

    const registryPath = resolveRegistryPath();

    if (!fs.existsSync(registryPath)) {
      throw new Error(
        `Project registry not found at: ${registryPath}. ` +
          `Set PROJECT_REGISTRY_PATH env var or create storage/project-registry.json.`,
      );
    }

    try {
      const raw = fs.readFileSync(registryPath, 'utf-8');
      const parsed = JSON.parse(raw) as ProjectRegistryFile;
      this.cache = parsed.projects;
      this.logger.log(`Loaded ${this.cache.length} project(s) from registry`);
      return this.cache;
    } catch (err) {
      throw new Error(`Failed to parse project registry at ${registryPath}: ${String(err)}`);
    }
  }

  findAll(): ProjectConfig[] {
    return this.load();
  }

  findByProjectId(projectId: string): ProjectConfig {
    const all = this.load();
    const found = all.find((p) => p.projectId === projectId);
    if (!found) {
      throw new NotFoundException(
        `Project not found in registry: "${projectId}". ` +
          `Available projects: ${all.map((p) => p.projectId).join(', ')}`,
      );
    }
    return found;
  }

  getDefaultProject(): ProjectConfig {
    return this.findByProjectId(DEFAULT_PROJECT_ID);
  }

  getEnabledSections(projectId: string): DirectorySection[] {
    const project = this.findByProjectId(projectId);
    return project.sections.filter((s) => s.enabled);
  }

  findSectionByKey(projectId: string, sectionKey: string): DirectorySection {
    const project = this.findByProjectId(projectId);
    const section = project.sections.find((s) => s.sectionKey === sectionKey);
    if (!section) {
      const available = project.sections.map((s) => s.sectionKey).join(', ');
      throw new NotFoundException(
        `Section "${sectionKey}" not found in project "${projectId}". ` +
          `Available sections: ${available}`,
      );
    }
    return section;
  }

  getAllowedSources(projectId: string): string[] {
    return this.findByProjectId(projectId).allowedSources;
  }

  getAllowedFileTypes(projectId: string): string[] {
    return this.findByProjectId(projectId).allowedFileTypes;
  }

  isSourceAllowed(projectId: string, source: string): boolean {
    return this.getAllowedSources(projectId).includes(source);
  }

  isFileTypeAllowed(projectId: string, fileType: string): boolean {
    return this.getAllowedFileTypes(projectId).includes(fileType);
  }

  clearCache(): void {
    this.cache = null;
  }

  getAllProjects(): ProjectConfig[] {
    return this.load();
  }
}
