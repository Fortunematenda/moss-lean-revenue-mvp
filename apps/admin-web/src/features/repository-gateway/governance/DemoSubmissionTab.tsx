'use client';

import { useState } from 'react';
import { createRepositoryDocument } from '@/lib/api';
import { DEMO_PAYLOADS } from '../demo-payloads';
import CustomDocumentForm from './CustomDocumentForm';
import styles from './GovernanceDashboard.module.css';

interface SubmitResult {
  label: string;
  status: 'success' | 'error' | 'conflict';
  documentId?: string;
  storagePath?: string;
  message: string;
  indexUpdated?: boolean;
  versionRegisterUpdated?: boolean;
  relationshipsUpdated?: boolean;
  auditLogged?: boolean;
}

interface Props {
  onSubmitSuccess: () => void;
}

export default function DemoSubmissionTab({ onSubmitSuccess }: Props) {
  const [results, setResults] = useState<Record<number, SubmitResult>>({});
  const [submitting, setSubmitting] = useState<Record<number, boolean>>({});

  const submit = async (index: number) => {
    const demo = DEMO_PAYLOADS[index];
    setSubmitting((s) => ({ ...s, [index]: true }));
    try {
      const res = await createRepositoryDocument(demo.payload as Parameters<typeof createRepositoryDocument>[0]);
      const data = res.data;
      setResults((r) => ({
        ...r,
        [index]: {
          label: demo.label,
          status: 'success',
          documentId: data?.document?.documentId ?? data?.document?.id,
          storagePath: data?.storedFiles?.documentPath,
          message: data?.message ?? 'Submitted successfully.',
          indexUpdated: data?.indexUpdated,
          versionRegisterUpdated: data?.versionRegisterUpdated,
          relationshipsUpdated: data?.relationshipsUpdated,
          auditLogged: data?.auditLogged,
        },
      }));
      onSubmitSuccess();
    } catch (err: unknown) {
      const e = err as { status?: number; body?: { message?: string; error?: string } };
      if (e?.status === 409) {
        setResults((r) => ({
          ...r,
          [index]: {
            label: demo.label,
            status: 'conflict',
            message:
              'This approved document version already exists in the repository. This proves the duplicate version protection is working correctly — approved versions are immutable.',
          },
        }));
      } else {
        setResults((r) => ({
          ...r,
          [index]: {
            label: demo.label,
            status: 'error',
            message: e?.body?.message ?? e?.body?.error ?? (err instanceof Error ? err.message : 'Submission failed'),
          },
        }));
      }
    } finally {
      setSubmitting((s) => ({ ...s, [index]: false }));
    }
  };

  return (
    <div>
      <div className={styles.errorBanner} style={{ background: '#fffbeb', borderColor: '#fcd34d', color: '#854d0e', marginBottom: '1.25rem' }}>
        <strong>⚠ Developer Demo — Internal Testing Only</strong>
        <div style={{ fontSize: '0.82rem', marginTop: '0.3rem' }}>
          This tab is for smoke testing and development use only. For production document submission,
          use the <strong>Submit Document</strong> tab instead.
        </div>
      </div>

      <div className={styles.card} style={{ marginBottom: '1.25rem' }}>
        <div className={styles.cardTitle}>How to use this tab</div>
        <p style={{ fontSize: '0.85rem', color: '#374151', lineHeight: 1.6 }}>
          Submit demo documents to the Repository Gateway without using PowerShell. Each button submits a
          pre-built payload to <code style={{ fontFamily: 'monospace' }}>POST /documents</code>. After submission,
          the Master Index, Version Register, Relationships and Audit Log tabs will update automatically.
        </p>
        <p style={{ fontSize: '0.82rem', color: '#6b7280', marginTop: '0.5rem' }}>
          Tip: Submit <strong>Decision Record v1</strong> before <strong>Specification v2 with Relationship</strong>
          so the target document exists in the Master Index for relationship enrichment.
        </p>
      </div>

      <div className={styles.demoGrid}>
        {DEMO_PAYLOADS.map((demo, i) => {
          const result = results[i];
          const busy = submitting[i] ?? false;
          return (
            <div key={i} className={styles.demoCard}>
              <div className={styles.demoCardTitle}>{demo.label}</div>
              <div className={styles.demoCardDesc}>{demo.description}</div>
              <div style={{ marginTop: '0.25rem' }}>
                <span className={`${styles.badge} ${styles.badgeGray}`} style={{ fontSize: '0.72rem' }}>
                  {demo.payload.documentCode}
                </span>
                {' '}
                <span className={`${styles.badge} ${styles.badgeBlue}`} style={{ fontSize: '0.72rem' }}>
                  {demo.payload.version}
                </span>
                {' '}
                <span className={`${styles.badge} ${demo.payload.status === 'approved' ? styles.badgeGreen : styles.badgeYellow}`}
                  style={{ fontSize: '0.72rem' }}>
                  {demo.payload.status}
                </span>
              </div>
              <button
                className={`${styles.btn} ${styles.btnPrimary}`}
                style={{ marginTop: '0.75rem', width: '100%' }}
                disabled={busy}
                onClick={() => submit(i)}
              >
                {busy ? 'Submitting…' : `Submit ${demo.label}`}
              </button>

              {result && (
                <div className={`${styles.resultBox} ${
                  result.status === 'success' ? styles.resultSuccess :
                  result.status === 'conflict' ? styles.resultConflict :
                  styles.resultError
                }`} style={{ marginTop: '0.75rem' }}>
                  <div className={styles.resultTitle}>
                    {result.status === 'success' ? '✓ Submitted' :
                     result.status === 'conflict' ? '⚠ Duplicate Protected' :
                     '✗ Error'}
                  </div>
                  <div style={{ fontSize: '0.78rem', marginBottom: '0.4rem' }}>{result.message}</div>
                  {result.documentId && (
                    <div className={styles.mono} style={{ fontSize: '0.72rem', marginTop: '0.3rem' }}>
                      ID: {result.documentId}
                    </div>
                  )}
                  {result.storagePath && (
                    <div className={styles.mono} style={{ fontSize: '0.7rem', color: '#374151', marginTop: '0.2rem', wordBreak: 'break-all' }}>
                      {result.storagePath}
                    </div>
                  )}
                  {result.status === 'success' && (
                    <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                      {result.indexUpdated && <span className={`${styles.badge} ${styles.badgeGreen}`} style={{ fontSize: '0.68rem' }}>Index ✓</span>}
                      {result.versionRegisterUpdated && <span className={`${styles.badge} ${styles.badgeGreen}`} style={{ fontSize: '0.68rem' }}>Versions ✓</span>}
                      {result.relationshipsUpdated && <span className={`${styles.badge} ${styles.badgePurple}`} style={{ fontSize: '0.68rem' }}>Relations ✓</span>}
                      {result.auditLogged && <span className={`${styles.badge} ${styles.badgeBlue}`} style={{ fontSize: '0.68rem' }}>Audited ✓</span>}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Custom Document Form ── */}
      <hr className={styles.divider} style={{ margin: '2rem 0 1.5rem' }} />
      <div className={styles.card}>
        <div style={{ marginBottom: '1.25rem' }}>
          <div className={styles.sectionHeading}>Submit Custom Document</div>
          <p className={styles.sectionSubheading}>
            Submit any document through the Repository Gateway. Fill in the fields below,
            choose a status and document type, and submit. The gateway validates, routes,
            stores (if approved), and updates all governance records automatically.
          </p>
        </div>
        <CustomDocumentForm onSubmitSuccess={onSubmitSuccess} />
      </div>
    </div>
  );
}
