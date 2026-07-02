'use client';

import { useEffect, useState } from 'react';
import { getGovernanceProjects } from '@/lib/api';
import type { ProjectConfig } from '../governance-types';
import styles from './GovernanceDashboard.module.css';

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

  if (loading) return <div className={styles.loading}>Loading projects…</div>;

  return (
    <div>
      {error && <div className={styles.errorBanner}>⚠ {error}</div>}
      <div className={styles.refreshRow}>
        <button className={styles.btn} onClick={load}>↺ Refresh</button>
      </div>

      {projects.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>🗂</div>
          No projects found in registry.
        </div>
      ) : (
        projects.map((p) => (
          <div key={p.projectId} className={styles.card} style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontWeight: 700, fontSize: '1rem' }}>{p.projectName}</span>
                <span className={`${styles.badge} ${styles.badgeBlue}`} style={{ marginLeft: '0.6rem' }}>
                  {p.repositoryProvider}
                </span>
              </div>
              <button
                className={styles.expandBtn}
                onClick={() => setExpanded(expanded === p.projectId ? null : p.projectId)}
              >
                {expanded === p.projectId ? 'Collapse ▲' : 'Expand ▼'}
              </button>
            </div>
            <div style={{ fontSize: '0.82rem', color: '#6b7280', marginTop: '0.25rem' }}>
              {p.clientName} · <span className={styles.mono}>{p.projectId}</span>
            </div>
            <div className={styles.mono} style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.15rem' }}>
              {p.repositoryRoot}
            </div>

            {expanded === p.projectId && (
              <div style={{ marginTop: '1rem' }}>
                <div className={styles.cardTitle}>Allowed Sources</div>
                <div className={styles.tagRow} style={{ marginBottom: '0.75rem' }}>
                  {p.allowedSources.map((s) => <span key={s} className={styles.tag}>{s}</span>)}
                </div>

                <div className={styles.cardTitle}>Allowed File Types</div>
                <div className={styles.tagRow} style={{ marginBottom: '0.75rem' }}>
                  {p.allowedFileTypes.map((f) => <span key={f} className={styles.tag}>{f}</span>)}
                </div>

                <div className={styles.cardTitle}>Directory Sections ({p.sections.length})</div>
                <div style={{ overflowX: 'auto' }}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Section Key</th>
                        <th>Display Name</th>
                        <th>Enabled</th>
                        <th>Accepted Document Types</th>
                      </tr>
                    </thead>
                    <tbody>
                      {p.sections
                        .slice()
                        .sort((a, b) => a.order - b.order)
                        .map((s) => (
                          <tr key={s.sectionKey}>
                            <td>{s.order}</td>
                            <td><span className={styles.mono}>{s.sectionKey}</span></td>
                            <td>{s.displayName}</td>
                            <td>
                              <span className={`${styles.badge} ${s.enabled ? styles.badgeGreen : styles.badgeGray}`}>
                                {s.enabled ? 'Yes' : 'No'}
                              </span>
                            </td>
                            <td>
                              <div className={styles.tagRow}>
                                {s.acceptedDocumentTypes.map((t) => (
                                  <span key={t} className={styles.tag}>{t}</span>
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
