'use client';

import { useEffect, useState } from 'react';
import { getGovernanceProjects } from '@/lib/api';
import type { ProjectConfig } from '../governance-types';

export default function ProjectsTab() {
  const [projects, setProjects] = useState<ProjectConfig[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getGovernanceProjects();
      setProjects(res.projects);
      if (res.projects.length === 1) setExpanded(res.projects[0].projectId);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <div className="text-gray-500">Loading projects…</div>;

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
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-slate-50"
        >
          ↺ Refresh
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
          <div className="mb-2 text-4xl">🗂</div>
          No projects found in registry.
        </div>
      ) : (
        projects.map((p) => (
          <div key={p.projectId} className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-lg font-bold text-gray-900">{p.projectName}</span>
                <span className="ml-3 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                  {p.repositoryProvider}
                </span>
              </div>
              <button
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
                onClick={() => setExpanded(expanded === p.projectId ? null : p.projectId)}
              >
                {expanded === p.projectId ? 'Collapse ▲' : 'Expand ▼'}
              </button>
            </div>
            <div className="mt-1 text-xs text-gray-600">
              {p.clientName} · <span className="font-mono">{p.projectId}</span>
            </div>
            <div className="mt-1 font-mono text-xs text-slate-500 truncate" title={p.repositoryRoot}>
              {p.repositoryRoot}
            </div>

            {expanded === p.projectId && (
              <div className="mt-4">
                <h4 className="mb-2 text-sm font-semibold text-gray-900">Allowed Sources</h4>
                <div className="mb-4 flex flex-wrap gap-2">
                  {p.allowedSources.map((s) => (
                    <span key={s} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-800">
                      {s}
                    </span>
                  ))}
                </div>

                <h4 className="mb-2 text-sm font-semibold text-gray-900">Allowed File Types</h4>
                <div className="mb-4 flex flex-wrap gap-2">
                  {p.allowedFileTypes.map((f) => (
                    <span key={f} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-800">
                      {f}
                    </span>
                  ))}
                </div>

                <h4 className="mb-2 text-sm font-semibold text-gray-900">Directory Sections ({p.sections.length})</h4>
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">#</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Section Key</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Display Name</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Enabled</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Accepted Document Types</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {p.sections
                        .slice()
                        .sort((a, b) => a.order - b.order)
                        .map((s) => (
                          <tr key={s.sectionKey}>
                            <td className="px-4 py-2 text-sm text-slate-700">{s.order}</td>
                            <td className="px-4 py-2 text-sm text-slate-700"><span className="font-mono text-xs">{s.sectionKey}</span></td>
                            <td className="px-4 py-2 text-sm text-slate-700">{s.displayName}</td>
                            <td className="px-4 py-2 text-sm text-slate-700">
                              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                                s.enabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'
                              }`}>
                                {s.enabled ? 'Yes' : 'No'}
                              </span>
                            </td>
                            <td className="px-4 py-2 text-sm text-slate-700">
                              <div className="flex flex-wrap gap-1">
                                {s.acceptedDocumentTypes.map((t) => (
                                  <span key={t} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-800">
                                    {t}
                                  </span>
                                ))}
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
