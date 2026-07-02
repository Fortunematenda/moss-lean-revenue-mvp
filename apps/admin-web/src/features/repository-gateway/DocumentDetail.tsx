'use client';

import { useEffect, useState } from 'react';
import { getRepositoryDocument } from '@/lib/api';
import type { RepositoryDocumentDetail } from './types';
import styles from './DocumentDetail.module.css';

interface Props {
  documentId: string;
  onClose: () => void;
}

export default function DocumentDetail({ documentId, onClose }: Props) {
  const [doc, setDoc] = useState<RepositoryDocumentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    getRepositoryDocument(documentId, true)
      .then((res) => {
        const data = res.data ?? (res as unknown as typeof res.data);
        const d = (data as { document?: RepositoryDocumentDetail })?.document;
        if (d) setDoc(d);
        else setError('Document data not found in response.');
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load document.');
      })
      .finally(() => setLoading(false));
  }, [documentId]);

  const statusClass = (s: string) => {
    if (s === 'approved') return styles.approved;
    if (s === 'draft') return styles.draft;
    if (s === 'review') return styles.review;
    return styles.archived;
  };

  return (
    <div className={styles.overlay} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={styles.panel}>
        <div className={styles.header}>
          <div className={styles.title}>{doc?.documentTitle ?? 'Document Detail'}</div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className={styles.body}>
          {loading && <div className={styles.loading}>Loading document…</div>}
          {error && <div className={styles.errorBox}>✗ {error}</div>}

          {!loading && !error && doc && (
            <>
              <div className={styles.sectionTitle}>Identity</div>
              <div className={styles.metaGrid}>
                <div className={styles.metaItem}>
                  <span className={styles.metaKey}>Document ID</span>
                  <span className={`${styles.metaVal} ${styles.idCode}`}>{doc.documentId}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaKey}>Document Code</span>
                  <span className={styles.metaVal}>{doc.documentCode}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaKey}>Version</span>
                  <span className={styles.metaVal}>{doc.version}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaKey}>Status</span>
                  <span className={`${styles.badge} ${statusClass(doc.status)}`}>{doc.status}</span>
                </div>
              </div>

              <div className={styles.sectionTitle}>Classification</div>
              <div className={styles.metaGrid}>
                <div className={styles.metaItem}>
                  <span className={styles.metaKey}>Module</span>
                  <span className={styles.metaVal}>{doc.moduleCode} — {doc.moduleName}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaKey}>Sub-Module</span>
                  <span className={styles.metaVal}>{doc.subModuleCode} — {doc.subModuleName}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaKey}>Chapter</span>
                  <span className={styles.metaVal}>{doc.chapterCode} — {doc.chapterName}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaKey}>Document Type</span>
                  <span className={styles.metaVal}>{doc.documentType}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaKey}>Source Platform</span>
                  <span className={styles.metaVal}>{doc.sourcePlatform}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaKey}>Project</span>
                  <span className={styles.metaVal}>{doc.projectName}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaKey}>Client</span>
                  <span className={styles.metaVal}>{doc.clientName}</span>
                </div>
              </div>

              <div className={styles.sectionTitle}>People &amp; Dates</div>
              <div className={styles.metaGrid}>
                <div className={styles.metaItem}>
                  <span className={styles.metaKey}>Created By</span>
                  <span className={styles.metaVal}>{doc.createdBy}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaKey}>Approved By</span>
                  <span className={styles.metaVal}>{doc.approvedBy ?? '—'}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaKey}>Date Created</span>
                  <span className={styles.metaVal}>{doc.dateCreated}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaKey}>Date Approved</span>
                  <span className={styles.metaVal}>{doc.dateApproved ?? '—'}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaKey}>Stored At</span>
                  <span className={styles.metaVal}>{doc.createdAt}</span>
                </div>
              </div>

              <div className={styles.sectionTitle}>Summary &amp; Tags</div>
              <div className={styles.metaGrid}>
                <div className={`${styles.metaItem}`} style={{ gridColumn: '1 / -1' }}>
                  <span className={styles.metaKey}>Summary</span>
                  <span className={styles.metaVal}>{doc.summary}</span>
                </div>
              </div>
              {doc.tags?.length > 0 && (
                <div className={styles.tags}>
                  {doc.tags.map((t) => <span key={t} className={styles.tag}>{t}</span>)}
                </div>
              )}

              <div className={styles.sectionTitle}>Storage Path</div>
              <div className={styles.pathCode}>{doc.storagePath}</div>

              {doc.documentContent && (
                <>
                  <div className={styles.sectionTitle}>Document Content</div>
                  <pre className={styles.contentBox}>{doc.documentContent}</pre>
                </>
              )}
            </>
          )}
        </div>

        <div className={styles.footer}>
          <button className={styles.closeFooterBtn} onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
