'use client';

import { useEffect, useState } from 'react';
import { getRepositoryDocument } from '@/lib/api';
import type { RepositoryDocumentDetail } from './types';
import StatusBadge from '@/components/ui/StatusBadge';

interface Props {
  documentId: string;
  onClose: () => void;
}

export default function DocumentDetail({ documentId, onClose }: Props) {
  const [doc, setDoc] = useState<RepositoryDocumentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    getRepositoryDocument(documentId, true)
      .then((res) => {
        const d = res.data?.document;
        if (d) setDoc(d);
        else setError('Document data not found in response.');
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load document.');
      })
      .finally(() => setLoading(false));
  }, [documentId]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900">{doc?.documentTitle ?? 'Document Detail'}</h3>
          <button className="rounded-lg p-2 text-gray-500 hover:bg-slate-100" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="p-6">
          {loading && <div className="text-gray-500">Loading document…</div>}
          {error && <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">✗ {error}</div>}

          {!loading && !error && doc && (
            <>
              <h4 className="mb-4 text-sm font-semibold text-gray-900">Identity</h4>
              <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="text-sm font-medium text-gray-500">Document ID</div>
                  <div className="mt-1 font-mono text-xs text-slate-700">{doc.documentId}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500">Document Code</div>
                  <div className="mt-1 font-mono text-sm text-slate-700">{doc.documentCode}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500">Version</div>
                  <div className="mt-1 text-sm text-slate-700">{doc.version}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500">Status</div>
                  <div className="mt-1"><StatusBadge status={doc.status} /></div>
                </div>
              </div>

              <h4 className="mb-4 text-sm font-semibold text-gray-900">Classification</h4>
              <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="text-sm font-medium text-gray-500">Module</div>
                  <div className="mt-1 text-sm text-slate-700">{doc.moduleCode} — {doc.moduleName}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500">Sub-Module</div>
                  <div className="mt-1 text-sm text-slate-700">{doc.subModuleCode} — {doc.subModuleName}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500">Chapter</div>
                  <div className="mt-1 text-sm text-slate-700">{doc.chapterCode} — {doc.chapterName}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500">Document Type</div>
                  <div className="mt-1 text-sm text-slate-700">{doc.documentType}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500">Source Platform</div>
                  <div className="mt-1 text-sm text-slate-700">{doc.sourcePlatform}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500">Project</div>
                  <div className="mt-1 text-sm text-slate-700">{doc.projectName}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500">Client</div>
                  <div className="mt-1 text-sm text-slate-700">{doc.clientName}</div>
                </div>
              </div>

              <h4 className="mb-4 text-sm font-semibold text-gray-900">People & Dates</h4>
              <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="text-sm font-medium text-gray-500">Created By</div>
                  <div className="mt-1 text-sm text-slate-700">{doc.createdBy}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500">Approved By</div>
                  <div className="mt-1 text-sm text-slate-700">{doc.approvedBy ?? '—'}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500">Date Created</div>
                  <div className="mt-1 text-sm text-slate-700">{doc.dateCreated}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500">Date Approved</div>
                  <div className="mt-1 text-sm text-slate-700">{doc.dateApproved ?? '—'}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-500">Stored At</div>
                  <div className="mt-1 text-sm text-slate-700">{doc.createdAt}</div>
                </div>
              </div>

              <h4 className="mb-4 text-sm font-semibold text-gray-900">Summary & Tags</h4>
              <div className="mb-6 grid grid-cols-1 gap-4">
                <div>
                  <div className="text-sm font-medium text-gray-500">Summary</div>
                  <div className="mt-1 text-sm text-slate-700">{doc.summary}</div>
                </div>
              </div>
              {doc.tags?.length > 0 && (
                <div className="mb-6 flex flex-wrap gap-2">
                  {doc.tags.map((t) => <span key={t} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-800">{t}</span>)}
                </div>
              )}

              <h4 className="mb-4 text-sm font-semibold text-gray-900">Storage Path</h4>
              <div className="mb-6 font-mono text-xs text-slate-500">{doc.storagePath}</div>

              {doc.documentContent && (
                <>
                  <h4 className="mb-4 text-sm font-semibold text-gray-900">Document Content</h4>
                  <pre className="mb-6 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">{doc.documentContent}</pre>
                </>
              )}
            </>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-200 p-6">
          <button className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:bg-slate-50" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
