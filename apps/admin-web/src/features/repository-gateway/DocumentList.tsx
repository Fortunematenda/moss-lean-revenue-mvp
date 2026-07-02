'use client';

import { useCallback, useEffect, useState } from 'react';
import { listRepositoryDocuments } from '@/lib/api';
import type { DocumentFilterParams, RepositoryDocumentMetadata } from './types';
import StatusBadge from '@/components/ui/StatusBadge';

interface Props {
  refreshKey: number;
  onView: (documentId: string) => void;
}

const EMPTY_FILTERS: DocumentFilterParams = {
  documentCode: '',
  documentTitle: '',
  moduleCode: '',
  documentType: '',
  version: '',
  sourcePlatform: '',
  tag: '',
};

export default function DocumentList({ refreshKey, onView }: Props) {
  const [filters, setFilters] = useState<DocumentFilterParams>(EMPTY_FILTERS);
  const [docs, setDocs] = useState<RepositoryDocumentMetadata[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setFilter = (key: keyof DocumentFilterParams) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setFilters((prev) => ({ ...prev, [key]: e.target.value }));

  const doSearch = useCallback(async (activeFilters: DocumentFilterParams) => {
    setLoading(true);
    setError(null);
    try {
      const res = await listRepositoryDocuments(activeFilters);
      const list = res.data?.documents ?? [];
      const count = res.data?.total ?? list.length;
      const sorted = list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setDocs(sorted);
      setTotal(count);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load documents');
      setDocs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    doSearch(EMPTY_FILTERS);
  }, [refreshKey, doSearch]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    doSearch(filters);
  };

  const handleClear = () => {
    setFilters(EMPTY_FILTERS);
    doSearch(EMPTY_FILTERS);
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">Documents</h2>

      <form onSubmit={handleSearch}>
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <input className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="Document Code" value={filters.documentCode ?? ''} onChange={setFilter('documentCode')} />
          <input className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="Title (partial)" value={filters.documentTitle ?? ''} onChange={setFilter('documentTitle')} />
          <input className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="Module Code" value={filters.moduleCode ?? ''} onChange={setFilter('moduleCode')} />
          <input className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="Document Type" value={filters.documentType ?? ''} onChange={setFilter('documentType')} />
          <input className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="Version" value={filters.version ?? ''} onChange={setFilter('version')} />
          <input className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="Source Platform" value={filters.sourcePlatform ?? ''} onChange={setFilter('sourcePlatform')} />
          <input className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="Tag" value={filters.tag ?? ''} onChange={setFilter('tag')} />
        </div>
        <div className="mb-4 flex gap-3">
          <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed" disabled={loading}>
            {loading ? 'Searching…' : 'Search'}
          </button>
          <button type="button" className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50" onClick={handleClear}>
            Clear
          </button>
        </div>
      </form>

      {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">{error}</div>}

      {!error && (
        <div className="mb-4 text-sm text-gray-600">
          {loading ? 'Loading…' : `${total} document${total !== 1 ? 's' : ''} found`}
        </div>
      )}

      {!loading && !error && docs.length === 0 && (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-8 text-center text-gray-500">
          No documents found. Submit an approved document to get started.
        </div>
      )}

      {docs.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Document ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Code</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Version</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Source</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Date Added</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Storage Path</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {docs.map((doc, index) => (
                <tr key={`${doc.documentId}-${doc.createdAt}-${index}`} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                    <span className="font-mono text-xs" title={doc.documentId}>{doc.documentId}</span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900" title={doc.documentTitle}>{doc.documentTitle}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900" title={doc.documentCode}>{doc.documentCode}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{doc.version}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                    <StatusBadge status={doc.status} />
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{doc.sourcePlatform}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{new Date(doc.createdAt).toLocaleString()}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                    <span className="font-mono text-xs truncate" title={doc.storagePath}>{doc.storagePath}</span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                    <button className="rounded-md border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100" onClick={() => onView(doc.documentId)}>
                      View →
                    </button>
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
