'use client';

import { useEffect, useState } from 'react';
import { getMasterDocumentIndex } from '@/lib/api';
import type { MasterDocumentIndex } from '../governance-types';
import styles from './GovernanceDashboard.module.css';

const PROJECT_ID = 'physical-risk-moss';

function statusBadgeClass(status: string): string {
  switch (status) {
    case 'approved': return styles.badgeGreen;
    case 'draft': return styles.badgeYellow;
    case 'review': return styles.badgeBlue;
    case 'archived': return styles.badgeGray;
    default: return styles.badgeGray;
  }
}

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

  if (loading) return <div className={styles.loading}>Loading Master Document Index…</div>;

  return (
    <div>
      {error && <div className={styles.errorBanner}>⚠ {error}</div>}
      <div className={styles.refreshRow}>
        <button className={styles.btn} onClick={load}>↺ Refresh</button>
      </div>

      {path && <div className={styles.path}>📄 {path}</div>}

      {index && (
        <div className={styles.statGrid} style={{ marginBottom: '1rem' }}>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Project</div>
            <div className={styles.statValue}>{index.projectName}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Client</div>
            <div className={styles.statValue}>{index.clientName}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Total Documents</div>
            <div className={styles.statValue}>{index.totalDocuments}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Last Updated</div>
            <div className={styles.statValue} style={{ fontSize: '0.78rem' }}>
              {new Date(index.lastUpdatedAt).toLocaleString()}
            </div>
          </div>
        </div>
      )}

      {!index || index.entries.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>📋</div>
          <div>No approved documents have been submitted yet.</div>
          <div style={{ fontSize: '0.8rem', marginTop: '0.4rem' }}>
            Use the Demo Submission tab to submit your first document.
          </div>
        </div>
      ) : (
        <div className={styles.card} style={{ padding: '0' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Document Code</th>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Version</th>
                  <th>Status</th>
                  <th>Section</th>
                  <th>Storage Path</th>
                </tr>
              </thead>
              <tbody>
                {index.entries.map((e) => (
                  <tr key={e.documentId}>
                    <td><span className={styles.mono}>{e.documentCode}</span></td>
                    <td style={{ maxWidth: '240px' }}>{e.documentTitle}</td>
                    <td><span className={styles.tag}>{e.documentType}</span></td>
                    <td><span className={`${styles.badge} ${styles.badgeBlue}`}>{e.version}</span></td>
                    <td>
                      <span className={`${styles.badge} ${statusBadgeClass(e.status)}`}>{e.status}</span>
                    </td>
                    <td><span className={styles.mono} style={{ fontSize: '0.75rem' }}>{e.sectionKey ?? '—'}</span></td>
                    <td>
                      <span className={styles.mono} style={{ fontSize: '0.72rem', color: '#9ca3af' }}>
                        {e.storagePath}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
