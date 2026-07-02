'use client';

import { useEffect, useState } from 'react';
import { getMasterDocumentIndex } from '@/lib/api';
import type { MasterDocumentIndex } from '../governance-types';
import StatusBadge from '@/components/ui/StatusBadge';

const PROJECT_ID = 'physical-risk-moss';

interface Props { refreshSignal?: number; }

export default function MasterIndexTab({ refreshSignal }: Props) {
  const [index, setIndex] = useState<MasterDocumentIndex | null>(null);
  const [path, setPath] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getMasterDocumentIndex(PROJECT_ID);
      setIndex(res.index);
      setPath(res.path);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [refreshSignal]);

  if (loading) return <div className="text-gray-500">Loading Master Document Index…</div>;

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

      {path && (
        <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 p-3 font-mono text-sm text-gray-700">
          📄 {path}
        </div>
      )}

      {index && (
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-sm font-medium text-gray-500">Project</div>
            <div className="mt-1 text-sm text-gray-900">{index.projectName}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-sm font-medium text-gray-500">Client</div>
            <div className="mt-1 text-sm text-gray-900">{index.clientName}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-sm font-medium text-gray-500">Total Documents</div>
            <div className="mt-1 text-sm text-gray-900">{index.totalDocuments}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-sm font-medium text-gray-500">Last Updated</div>
            <div className="mt-1 text-xs text-gray-900">
              {new Date(index.lastUpdatedAt).toLocaleString()}
            </div>
          </div>
        </div>
      )}

      {!index || index.entries.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
          <div className="mb-2 text-4xl">📋</div>
          <div className="text-gray-700">No approved documents have been submitted yet.</div>
          <div className="mt-2 text-sm text-gray-500">
            Use the Submit Document tab to submit your first document.
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Document Code</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Title</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Type</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Version</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Section</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Storage Path</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {index.entries.map((e) => (
                <tr key={e.documentId} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                    <span className="font-mono text-xs">{e.documentCode}</span>
                  </td>
                  <td className="max-w-[240px] truncate px-4 py-3 text-sm text-slate-700" title={e.documentTitle}>
                    {e.documentTitle}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-800">
                      {e.documentType}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                      {e.version}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                    <StatusBadge status={e.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                    <span className="font-mono text-xs">{e.sectionKey ?? '—'}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                    <span className="max-w-[420px] truncate font-mono text-xs text-slate-500" title={e.storagePath}>
                      {e.storagePath}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
