'use client';

import { useEffect, useState } from 'react';
import { getGovernanceProjects, getRegistryValidation } from '@/lib/api';
import type { ProjectConfig, RegistryValidationResult } from '../governance-types';
import styles from './GovernanceDashboard.module.css';

export default function OverviewTab() {
  const [project, setProject] = useState<ProjectConfig | null>(null);
  const [validation, setValidation] = useState<RegistryValidationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [projRes, valRes] = await Promise.all([getGovernanceProjects(), getRegistryValidation()]);
      setProject(projRes.projects[0] ?? null);
      setValidation(valRes);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <div className={styles.loading}>Loading overview…</div>;

  return (
    <div>
      {error && <div className={styles.errorBanner}>⚠ {error}</div>}

      <div className={styles.refreshRow}>
        <button className={styles.btn} onClick={load}>↺ Refresh</button>
      </div>

      <div className={styles.statGrid}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>API Connection</div>
          <div className={styles.statValue}>
            <span className={`${styles.badge} ${error ? styles.badgeRed : styles.badgeGreen}`}>
              {error ? 'Offline' : 'Online'}
            </span>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Governance Validation</div>
          <div className={styles.statValue}>
            {validation ? (
              <span className={`${styles.badge} ${validation.valid ? styles.badgeGreen : styles.badgeRed}`}>
                {validation.valid ? 'Valid' : 'Invalid'}
              </span>
            ) : '—'}
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Project Count</div>
          <div className={styles.statValue}>{validation?.projectCount ?? '—'}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Directory Sections</div>
          <div className={styles.statValue}>{project?.sections.length ?? '—'}</div>
        </div>
      </div>

      {project && (
        <>
          <div className={styles.card}>
            <div className={styles.cardTitle}>Project</div>
            <div className={styles.statGrid}>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Project Name</div>
                <div className={styles.statValue}>{project.projectName}</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Client</div>
                <div className={styles.statValue}>{project.clientName}</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Project ID</div>
                <div className={`${styles.statValue} ${styles.mono}`}>{project.projectId}</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Repository Provider</div>
                <div className={styles.statValue}>{project.repositoryProvider}</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statLabel}>Repository Root</div>
                <div className={`${styles.statValue} ${styles.mono}`} style={{ fontSize: '0.78rem' }}>
                  {project.repositoryRoot}
                </div>
              </div>
            </div>
          </div>

          <div className={styles.card}>
            <div className={styles.cardTitle}>Allowed Sources</div>
            <div className={styles.tagRow}>
              {project.allowedSources.map((s) => (
                <span key={s} className={styles.tag}>{s}</span>
              ))}
            </div>
          </div>

          <div className={styles.card}>
            <div className={styles.cardTitle}>Allowed File Types</div>
            <div className={styles.tagRow}>
              {project.allowedFileTypes.map((f) => (
                <span key={f} className={styles.tag}>{f}</span>
              ))}
            </div>
          </div>
        </>
      )}

      {validation && (
        <div className={styles.card}>
          <div className={styles.cardTitle}>Governance Validation</div>
          <div className={styles.statGrid}>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Status</div>
              <div className={styles.statValue}>
                <span className={`${styles.badge} ${validation.valid ? styles.badgeGreen : styles.badgeRed}`}>
                  {validation.valid ? '✓ Valid' : '✗ Invalid'}
                </span>
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Errors</div>
              <div className={styles.statValue}>{validation.errors.length}</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Warnings</div>
              <div className={styles.statValue}>{validation.warnings.length}</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Validated At</div>
              <div className={styles.statValue} style={{ fontSize: '0.78rem' }}>
                {new Date(validation.validatedAt).toLocaleTimeString()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
