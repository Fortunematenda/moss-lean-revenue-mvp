'use client';

import { useEffect, useState } from 'react';
import { getDocumentRelationships } from '@/lib/api';
import type { DocumentRelationship, DocumentRelationshipsRegister } from '../governance-types';

const PROJECT_ID = 'physical-risk-moss';

const RELATIONSHIP_TYPES = [
  '', 'references', 'depends_on', 'supersedes', 'related_to',
  'implements', 'governs', 'supports', 'derives_from',
  'records_decision_for', 'documents_change_for',
];

interface Props { refreshSignal?: number; }

export default function RelationshipsTab({ refreshSignal }: Props) {
  const [register, setRegister] = useState<DocumentRelationshipsRegister | null>(null);
  const [path, setPath] = useState('');
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [sourceFilter, setSourceFilter] = useState('');
  const [targetFilter, setTargetFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const load = async (source?: string, target?: string, type?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getDocumentRelationships(PROJECT_ID, {
        sourceDocumentCode: source || undefined,
        targetDocumentCode: target || undefined,
        relationshipType: type || undefined,
      });
      setRegister(res.register);
      setPath(res.path);
      setTotal(res.totalRelationships);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [refreshSignal]);

  const applyFilters = () => load(sourceFilter, targetFilter, typeFilter);
  const clearFilters = () => {
    setSourceFilter('');
    setTargetFilter('');
    setTypeFilter('');
    load();
  };

  const getRelBadgeColor = (t: string) => {
    switch (t) {
      case 'implements': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'depends_on': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'supersedes': return 'bg-red-100 text-red-800 border-red-200';
      case 'governs': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div>
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
          ⚠ {error}
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Source Document Code</label>
          <input
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            placeholder="e.g. MOSS-DEMO-SPEC-001"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Target Document Code</label>
          <input
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            value={targetFilter}
            onChange={(e) => setTargetFilter(e.target.value)}
            placeholder="e.g. MOSS-DEMO-DEC-001"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Relationship Type</label>
          <select className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            {RELATIONSHIP_TYPES.map((t) => (
              <option key={t} value={t}>{t || 'All types'}</option>
            ))}
          </select>
        </div>
        <div className="flex items-end gap-2">
          <button className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700" onClick={applyFilters}>
            Filter
          </button>
          <button className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50" onClick={clearFilters}>
            Clear
          </button>
          <button className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50" onClick={() => load(sourceFilter, targetFilter, typeFilter)}>
            ↺
          </button>
        </div>
      </div>

      {path && (
        <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 p-3 font-mono text-sm text-gray-700">
          📄 {path}
        </div>
      )}

      {loading ? (
        <div className="text-gray-500">Loading relationships…</div>
      ) : !register || register.relationships.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
          <div className="mb-2 text-4xl">🔗</div>
          <div className="text-gray-700">No document relationships found.</div>
          <div className="mt-2 text-sm text-gray-500">
            Submit a document with a <code className="rounded bg-gray-200 px-1 py-0.5">relationships</code> field to create links.
          </div>
        </div>
      ) : (
        <>
          <div className="mb-4 text-sm text-gray-600">
            Showing {register.relationships.length} of {total} relationship{total !== 1 ? 's' : ''}
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Source</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Source Ver.</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Target</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Target Ver.</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Target Title</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {register.relationships.map((r: DocumentRelationship) => (
                  <tr key={r.relationshipId} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                      <span className="font-mono text-xs">{r.sourceDocumentCode}</span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                        {r.sourceVersion}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                      <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${getRelBadgeColor(r.relationshipType)}`}>
                        {r.relationshipType}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                      <span className="font-mono text-xs">{r.targetDocumentCode}</span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-800">
                        {r.targetVersion}
                      </span>
                    </td>
                    <td className="max-w-[200px] truncate px-4 py-3 text-xs text-slate-700" title={r.targetDocumentTitle ?? undefined}>
                      {r.targetDocumentTitle ?? <span className="text-gray-400">—</span>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
