'use client';

import { useEffect, useState } from 'react';
import { getAuditLog } from '@/lib/api';
import type { AuditEvent, AuditLog } from '../governance-types';
import StatusBadge from '@/components/ui/StatusBadge';

const PROJECT_ID = 'physical-risk-moss';

const EVENT_TYPES = [
  '', 'document_received', 'metadata_validated', 'route_resolved',
  'document_stored', 'master_index_updated', 'version_register_updated',
  'relationships_updated', 'submission_completed',
  'draft_or_review_skipped_storage', 'submission_failed',
];

const EVENT_STATUSES = ['', 'success', 'failure', 'skipped'];

interface Props { refreshSignal?: number; }

export default function AuditLogTab({ refreshSignal }: Props) {
  const [auditLog, setAuditLog] = useState<AuditLog | null>(null);
  const [path, setPath] = useState('');
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [codeFilter, setCodeFilter] = useState('');

  const load = async (type?: string, status?: string, code?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAuditLog(PROJECT_ID, {
        eventType: type || undefined,
        eventStatus: status || undefined,
        documentCode: code || undefined,
      });
      setAuditLog(res.auditLog);
      setPath(res.path);
      setTotal(res.totalEvents);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [refreshSignal]);

  const applyFilters = () => load(typeFilter, statusFilter, codeFilter);
  const clearFilters = () => {
    setTypeFilter('');
    setStatusFilter('');
    setCodeFilter('');
    load();
  };

  const events = auditLog
    ? [...auditLog.events].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    : [];

  const getStatusBadgeColor = (s: string) => {
    switch (s) {
      case 'success': return 'bg-green-100 text-green-800 border-green-200';
      case 'failure': return 'bg-red-100 text-red-800 border-red-200';
      case 'skipped': return 'bg-amber-100 text-amber-800 border-amber-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getEventTypeBadgeColor = (t: string) => {
    if (t.includes('failed') || t.includes('failure')) return 'bg-red-100 text-red-800 border-red-200';
    if (t.includes('skipped')) return 'bg-amber-100 text-amber-800 border-amber-200';
    if (t === 'submission_completed') return 'bg-green-100 text-green-800 border-green-200';
    return 'bg-gray-100 text-gray-800 border-gray-200';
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
          <label className="block text-sm font-medium text-gray-700">Event Type</label>
          <select className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            {EVENT_TYPES.map((t) => (
              <option key={t} value={t}>{t || 'All event types'}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Event Status</label>
          <select className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            {EVENT_STATUSES.map((s) => (
              <option key={s} value={s}>{s || 'All statuses'}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Document Code</label>
          <input
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            value={codeFilter}
            onChange={(e) => setCodeFilter(e.target.value)}
            placeholder="e.g. MOSS-DEMO-SPEC-001"
          />
        </div>
        <div className="flex items-end gap-2">
          <button className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700" onClick={applyFilters}>
            Filter
          </button>
          <button className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50" onClick={clearFilters}>
            Clear
          </button>
          <button className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50" onClick={() => load(typeFilter, statusFilter, codeFilter)}>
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
        <div className="text-gray-500">Loading audit log…</div>
      ) : events.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
          <div className="mb-2 text-4xl">📋</div>
          <div className="text-gray-700">No audit events found.</div>
          <div className="mt-2 text-sm text-gray-500">
            Submit a document to start recording audit events.
          </div>
        </div>
      ) : (
        <>
          <div className="mb-4 text-sm text-gray-600">
            Showing {events.length} of {total} event{total !== 1 ? 's' : ''} · newest first
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Timestamp</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Event Type</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Document Code</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Title</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Section</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Actor</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Message</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {events.map((e: AuditEvent) => (
                  <tr key={e.auditId} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                      {new Date(e.timestamp).toLocaleString()}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                      <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${getEventTypeBadgeColor(e.eventType)}`}>
                        {e.eventType}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                      <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${getStatusBadgeColor(e.eventStatus)}`}>
                        {e.eventStatus}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                      {e.documentCode
                        ? <span className="font-mono text-xs">{e.documentCode}</span>
                        : <span className="text-gray-400">—</span>}
                    </td>
                    <td className="max-w-[180px] truncate px-4 py-3 text-xs text-slate-700" title={e.documentTitle ?? undefined}>
                      {e.documentTitle ?? <span className="text-gray-400">—</span>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                      {e.sectionKey
                        ? <span className="font-mono text-xs">{e.sectionKey}</span>
                        : <span className="text-gray-400">—</span>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-700">
                      {e.actor ?? <span className="text-gray-400">—</span>}
                    </td>
                    <td className="max-w-[220px] truncate px-4 py-3 text-xs text-slate-700" title={e.message}>
                      {e.message}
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
