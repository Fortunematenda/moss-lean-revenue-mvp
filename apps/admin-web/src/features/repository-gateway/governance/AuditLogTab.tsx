'use client';

import { useEffect, useState } from 'react';
import { getAuditLog } from '@/lib/api';
import type { AuditEvent, AuditLog } from '../governance-types';
import styles from './GovernanceDashboard.module.css';

const PROJECT_ID = 'physical-risk-moss';

const EVENT_TYPES = [
  '', 'document_received', 'metadata_validated', 'route_resolved',
  'document_stored', 'master_index_updated', 'version_register_updated',
  'relationships_updated', 'submission_completed',
  'draft_or_review_skipped_storage', 'submission_failed',
];

const EVENT_STATUSES = ['', 'success', 'failure', 'skipped'];

function statusClass(s: string): string {
  switch (s) {
    case 'success': return styles.badgeGreen;
    case 'failure': return styles.badgeRed;
    case 'skipped': return styles.badgeYellow;
    default: return styles.badgeGray;
  }
}

function eventTypeClass(t: string): string {
  if (t.includes('failed') || t.includes('failure')) return styles.badgeRed;
  if (t.includes('skipped')) return styles.badgeYellow;
  if (t === 'submission_completed') return styles.badgeGreen;
  return styles.badgeGray;
}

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

  return (
    <div>
      {error && <div className={styles.errorBanner}>⚠ {error}</div>}

      <div className={styles.filterRow}>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>Event Type</label>
          <select className={styles.filterSelect} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            {EVENT_TYPES.map((t) => (
              <option key={t} value={t}>{t || 'All event types'}</option>
            ))}
          </select>
        </div>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>Event Status</label>
          <select className={styles.filterSelect} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            {EVENT_STATUSES.map((s) => (
              <option key={s} value={s}>{s || 'All statuses'}</option>
            ))}
          </select>
        </div>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>Document Code</label>
          <input
            className={styles.filterInput}
            value={codeFilter}
            onChange={(e) => setCodeFilter(e.target.value)}
            placeholder="e.g. MOSS-DEMO-SPEC-001"
          />
        </div>
        <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={applyFilters} style={{ alignSelf: 'flex-end' }}>
          Filter
        </button>
        <button className={styles.btn} onClick={clearFilters} style={{ alignSelf: 'flex-end' }}>
          Clear
        </button>
        <button className={styles.btn} onClick={() => load(typeFilter, statusFilter, codeFilter)} style={{ alignSelf: 'flex-end' }}>
          ↺ Refresh
        </button>
      </div>

      {path && <div className={styles.path}>📄 {path}</div>}

      {loading ? (
        <div className={styles.loading}>Loading audit log…</div>
      ) : events.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>📋</div>
          <div>No audit events found.</div>
          <div style={{ fontSize: '0.8rem', marginTop: '0.4rem' }}>
            Submit a document to start recording audit events.
          </div>
        </div>
      ) : (
        <>
          <div style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '0.5rem' }}>
            Showing {events.length} of {total} event{total !== 1 ? 's' : ''} · newest first
          </div>
          <div className={styles.card} style={{ padding: 0 }}>
            <div style={{ overflowX: 'auto' }}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Event Type</th>
                    <th>Status</th>
                    <th>Document Code</th>
                    <th>Title</th>
                    <th>Section</th>
                    <th>Actor</th>
                    <th>Message</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((e: AuditEvent) => (
                    <tr key={e.auditId}>
                      <td style={{ fontSize: '0.72rem', whiteSpace: 'nowrap', color: '#6b7280' }}>
                        {new Date(e.timestamp).toLocaleString()}
                      </td>
                      <td>
                        <span className={`${styles.badge} ${eventTypeClass(e.eventType)}`}
                          style={{ fontSize: '0.7rem' }}>
                          {e.eventType}
                        </span>
                      </td>
                      <td>
                        <span className={`${styles.badge} ${statusClass(e.eventStatus)}`}>
                          {e.eventStatus}
                        </span>
                      </td>
                      <td>
                        {e.documentCode
                          ? <span className={styles.mono} style={{ fontSize: '0.75rem' }}>{e.documentCode}</span>
                          : <span style={{ color: '#9ca3af' }}>—</span>}
                      </td>
                      <td style={{ maxWidth: '180px', fontSize: '0.78rem' }}>
                        {e.documentTitle ?? <span style={{ color: '#9ca3af' }}>—</span>}
                      </td>
                      <td>
                        {e.sectionKey
                          ? <span className={styles.mono} style={{ fontSize: '0.72rem' }}>{e.sectionKey}</span>
                          : <span style={{ color: '#9ca3af' }}>—</span>}
                      </td>
                      <td style={{ fontSize: '0.78rem' }}>
                        {e.actor ?? <span style={{ color: '#9ca3af' }}>—</span>}
                      </td>
                      <td style={{ maxWidth: '220px', fontSize: '0.78rem', color: '#374151' }}>
                        {e.message}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
