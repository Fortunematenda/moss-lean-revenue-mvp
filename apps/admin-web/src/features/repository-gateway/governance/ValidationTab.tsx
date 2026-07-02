'use client';

import { useEffect, useState } from 'react';
import { getRegistryValidation } from '@/lib/api';
import type { RegistryValidationResult } from '../governance-types';
import styles from './GovernanceDashboard.module.css';

export default function ValidationTab() {
  const [result, setResult] = useState<RegistryValidationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setResult(await getRegistryValidation());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <div className={styles.loading}>Validating registry…</div>;

  return (
    <div>
      {error && <div className={styles.errorBanner}>⚠ {error}</div>}
      <div className={styles.refreshRow}>
        <button className={styles.btn} onClick={load}>↺ Re-validate</button>
      </div>

      {result && (
        <>
          <div className={styles.statGrid} style={{ marginBottom: '1.25rem' }}>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Status</div>
              <div className={styles.statValue}>
                <span className={`${styles.badge} ${result.valid ? styles.badgeGreen : styles.badgeRed}`} style={{ fontSize: '0.9rem', padding: '0.3rem 0.75rem' }}>
                  {result.valid ? '✓ Valid' : '✗ Invalid'}
                </span>
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Projects Validated</div>
              <div className={styles.statValue}>{result.projectCount}</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Errors</div>
              <div className={styles.statValue} style={{ color: result.errors.length > 0 ? '#991b1b' : '#065f46' }}>
                {result.errors.length}
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Warnings</div>
              <div className={styles.statValue} style={{ color: result.warnings.length > 0 ? '#854d0e' : '#065f46' }}>
                {result.warnings.length}
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statLabel}>Validated At</div>
              <div className={styles.statValue} style={{ fontSize: '0.78rem' }}>
                {new Date(result.validatedAt).toLocaleString()}
              </div>
            </div>
          </div>

          {result.errors.length > 0 && (
            <div className={styles.card} style={{ marginBottom: '1rem' }}>
              <div className={styles.cardTitle}>Errors ({result.errors.length})</div>
              <div className={styles.validationList}>
                {result.errors.map((e, i) => (
                  <div key={i} className={`${styles.validationItem} ${styles.validationItemError}`}>
                    <strong>[{e.code}]</strong> {e.message}
                    {e.projectId && <span style={{ marginLeft: '0.5rem', opacity: 0.7 }}>({e.projectId})</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.warnings.length > 0 && (
            <div className={styles.card} style={{ marginBottom: '1rem' }}>
              <div className={styles.cardTitle}>Warnings ({result.warnings.length})</div>
              <div className={styles.validationList}>
                {result.warnings.map((w, i) => (
                  <div key={i} className={`${styles.validationItem} ${styles.validationItemWarn}`}>
                    <strong>[{w.code}]</strong> {w.message}
                    {w.projectId && <span style={{ marginLeft: '0.5rem', opacity: 0.7 }}>({w.projectId})</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.valid && result.errors.length === 0 && result.warnings.length === 0 && (
            <div className={styles.card}>
              <div style={{ textAlign: 'center', padding: '1.5rem', color: '#065f46' }}>
                <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>✓</div>
                <div style={{ fontWeight: 700 }}>Registry is clean</div>
                <div style={{ fontSize: '0.82rem', color: '#6b7280', marginTop: '0.25rem' }}>
                  All 36 governance rules passed with no errors or warnings.
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
