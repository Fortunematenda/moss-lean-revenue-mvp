'use client';

import React, { useEffect, useState } from 'react';
import { getVersionRegister } from '@/lib/api';
import type { VersionRegister, VersionRegisterDocument } from '../governance-types';
import styles from './GovernanceDashboard.module.css';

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

  if (loading) return <div className={styles.loading}>Loading Version Register…</div>;

  return (
    <div>
      {error && <div className={styles.errorBanner}>⚠ {error}</div>}
      <div className={styles.refreshRow}>
        <button className={styles.btn} onClick={load}>↺ Refresh</button>
      </div>

      {path && <div className={styles.path}>📄 {path}</div>}

      {register && (
        <div className={styles.statGrid} style={{ marginBottom: '1rem' }}>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Total Documents</div>
            <div className={styles.statValue}>{register.totalDocuments}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Total Versions</div>
            <div className={styles.statValue}>{register.totalVersions}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Last Updated</div>
            <div className={styles.statValue} style={{ fontSize: '0.78rem' }}>
              {new Date(register.lastUpdatedAt).toLocaleString()}
            </div>
          </div>
        </div>
      )}

      {!register || register.documents.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>📑</div>
          <div>No documents in the Version Register yet.</div>
          <div style={{ fontSize: '0.8rem', marginTop: '0.4rem' }}>
            Submit an approved document to populate the register.
          </div>
        </div>
      ) : (
        <div className={styles.card} style={{ padding: 0 }}>
          <div style={{ overflowX: 'auto' }}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Document Code</th>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Latest Version</th>
                  <th>Status</th>
                  <th>Versions</th>
                  <th>History</th>
                </tr>
              </thead>
              <tbody>
                {register.documents.map((doc: VersionRegisterDocument) => (
                  <React.Fragment key={doc.documentCode}>
                    <tr>
                      <td><span className={styles.mono}>{doc.documentCode}</span></td>
                      <td style={{ maxWidth: '220px' }}>{doc.documentTitle}</td>
                      <td><span className={styles.tag}>{doc.documentType}</span></td>
                      <td><span className={`${styles.badge} ${styles.badgeBlue}`}>{doc.latestVersion}</span></td>
                      <td>
                        <span className={`${styles.badge} ${doc.latestStatus === 'approved' ? styles.badgeGreen : styles.badgeGray}`}>
                          {doc.latestStatus}
                        </span>
                      </td>
                      <td>{doc.totalVersions}</td>
                      <td>
                        {doc.totalVersions > 1 && (
                          <button
                            className={styles.expandBtn}
                            onClick={() => setExpanded(expanded === doc.documentCode ? null : doc.documentCode)}
                          >
                            {expanded === doc.documentCode ? 'Hide ▲' : `Show ${doc.totalVersions} ▼`}
                          </button>
                        )}
                      </td>
                    </tr>
                    {expanded === doc.documentCode && doc.versions.map((v) => (
                      <tr key={v.documentId} style={{ background: '#f9fafb' }}>
                        <td colSpan={2} style={{ paddingLeft: '2rem', color: '#6b7280' }}>
                          <span className={styles.mono} style={{ fontSize: '0.75rem' }}>{v.documentId}</span>
                        </td>
                        <td></td>
                        <td><span className={`${styles.badge} ${styles.badgeGray}`}>{v.version}</span></td>
                        <td>
                          <span className={`${styles.badge} ${v.status === 'approved' ? styles.badgeGreen : styles.badgeGray}`}>
                            {v.status}
                          </span>
                        </td>
                        <td></td>
                        <td style={{ fontSize: '0.72rem', color: '#9ca3af' }}>
                          {new Date(v.indexedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
