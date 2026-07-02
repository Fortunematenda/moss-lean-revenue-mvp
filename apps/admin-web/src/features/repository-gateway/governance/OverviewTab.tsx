'use client';

import { useEffect, useState } from 'react';
import { getGovernanceProjects, getRegistryValidation } from '@/lib/api';
import type { ProjectConfig, RegistryValidationResult } from '../governance-types';
import StatCard from '@/components/ui/StatCard';
import StatusBadge from '@/components/ui/StatusBadge';

export default function OverviewTab() {
  const [project, setProject] = useState<ProjectConfig | null>(null);
  const [validation, setValidation] = useState<RegistryValidationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [projRes, valRes] = await Promise.all([getGovernanceProjects(), getRegistryValidation()]);
      setProject(projRes.projects[0] ?? null);
      setValidation(valRes);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <div className="text-gray-500">Loading overview…</div>;

  return (
    <div>
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
          ⚠ {error}
        </div>
      )}

      <div className="mb-6 flex justify-end">
        <button
          onClick={load}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          ↺ Refresh
        </button>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="API Connection"
          value={error ? 'Offline' : 'Online'}
          color={error ? 'red' : 'green'}
        />
        <StatCard
          title="Governance Validation"
          value={validation ? (validation.valid ? 'Valid' : 'Invalid') : '—'}
          color={validation ? (validation.valid ? 'green' : 'red') : 'gray'}
        />
        <StatCard
          title="Project Count"
          value={validation?.projectCount ?? '—'}
          color="blue"
        />
        <StatCard
          title="Directory Sections"
          value={project?.sections.length ?? '—'}
          color="blue"
        />
      </div>

      {project && (
        <>
          <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">Project</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <div className="text-sm font-medium text-gray-500">Project Name</div>
                <div className="mt-1 text-sm text-gray-900">{project.projectName}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Client</div>
                <div className="mt-1 text-sm text-gray-900">{project.clientName}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Project ID</div>
                <div className="mt-1 font-mono text-sm text-gray-900">{project.projectId}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Repository Provider</div>
                <div className="mt-1 text-sm text-gray-900">{project.repositoryProvider}</div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-sm font-medium text-gray-500">Repository Root</div>
                <div className="mt-1 font-mono text-sm text-gray-900 truncate" title={project.repositoryRoot}>
                  {project.repositoryRoot}
                </div>
              </div>
            </div>
          </div>

          <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">Allowed Sources</h3>
            <div className="flex flex-wrap gap-2">
              {project.allowedSources.map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-800"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">Allowed File Types</h3>
            <div className="flex flex-wrap gap-2">
              {project.allowedFileTypes.map((f) => (
                <span
                  key={f}
                  className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-800"
                >
                  {f}
                </span>
              ))}
            </div>
          </div>
        </>
      )}

      {validation && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Governance Validation</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="text-sm font-medium text-gray-500">Status</div>
              <div className="mt-1">
                <StatusBadge status={validation.valid ? 'valid' : 'invalid'} />
              </div>
            </div>
            <div>
              <div className="text-sm font-medium text-gray-500">Errors</div>
              <div className="mt-1 text-sm text-gray-900">{validation.errors.length}</div>
            </div>
            <div>
              <div className="text-sm font-medium text-gray-500">Warnings</div>
              <div className="mt-1 text-sm text-gray-900">{validation.warnings.length}</div>
            </div>
            <div>
              <div className="text-sm font-medium text-gray-500">Validated At</div>
              <div className="mt-1 text-xs text-gray-900">
                {new Date(validation.validatedAt).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
