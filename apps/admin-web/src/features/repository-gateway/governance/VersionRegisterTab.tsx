'use client';

import React, { useEffect, useState } from 'react';
import { getVersionRegister } from '@/lib/api';
import type { VersionRegister, VersionRegisterDocument } from '../governance-types';
import StatusBadge from '@/components/ui/StatusBadge';

const PROJECT_ID = 'physical-risk-moss';

interface Props { refreshSignal?: number; }

export default function VersionRegisterTab({ refreshSignal }: Props) {
  const [register, setRegister] = useState<VersionRegister | null>(null);
  const [path, setPath] = useState<string>('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getVersionRegister(PROJECT_ID);
      setRegister(res.register);
      setPath(res.path);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [refreshSignal]);

  if (loading) return <div className="text-gray-500">Loading Version Register…</div>;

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

      {register && (
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-sm font-medium text-gray-500">Total Documents</div>
            <div className="mt-1 text-sm text-gray-900">{register.totalDocuments}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-sm font-medium text-gray-500">Total Versions</div>
            <div className="mt-1 text-sm text-gray-900">{register.totalVersions}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-sm font-medium text-gray-500">Last Updated</div>
            <div className="mt-1 text-xs text-gray-900">
              {new Date(register.lastUpdatedAt).toLocaleString()}
            </div>
          </div>
        </div>
      )}

      {!register || register.documents.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
          <div className="mb-2 text-4xl">📑</div>
          <div className="text-gray-700">No documents in the Version Register yet.</div>
          <div className="mt-2 text-sm text-gray-500">
            Submit an approved document to populate the register.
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
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Latest Version</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Versions</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">History</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {register.documents.map((doc: VersionRegisterDocument) => (
                <React.Fragment key={doc.documentCode}>
                  <tr>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                      <span className="font-mono text-xs">{doc.documentCode}</span>
                    </td>
                    <td className="max-w-[220px] truncate px-4 py-3 text-sm text-slate-700" title={doc.documentTitle}>
                      {doc.documentTitle}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-800">
                        {doc.documentType}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                        {doc.latestVersion}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                      <StatusBadge status={doc.latestStatus} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">{doc.totalVersions}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                      {doc.totalVersions > 1 && (
                        <button
                          className="text-sm font-medium text-blue-600 hover:text-blue-800"
                          onClick={() => setExpanded(expanded === doc.documentCode ? null : doc.documentCode)}
                        >
                          {expanded === doc.documentCode ? 'Hide ▲' : `Show ${doc.totalVersions} ▼`}
                        </button>
                      )}
                    </td>
                  </tr>
                  {expanded === doc.documentCode && doc.versions.map((v) => (
                    <tr key={v.documentId} className="bg-slate-50">
                      <td colSpan={2} className="pl-12 pr-6 py-3 text-sm text-slate-600">
                        <span className="font-mono text-xs">{v.documentId}</span>
                      </td>
                      <td className="px-4 py-3"></td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-800">
                          {v.version}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                        <StatusBadge status={v.status} />
                      </td>
                      <td className="px-4 py-3"></td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {new Date(v.indexedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
