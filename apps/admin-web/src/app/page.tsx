'use client';

import { useState } from 'react';
import DocumentForm from '@/features/repository-gateway/DocumentForm';
import DocumentList from '@/features/repository-gateway/DocumentList';
import DocumentDetail from '@/features/repository-gateway/DocumentDetail';
import HealthStatus from '@/features/repository-gateway/HealthStatus';
import styles from './page.module.css';

export default function RepositoryGatewayPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [viewingId, setViewingId] = useState<string | null>(null);

  const handleDocumentCreated = () => {
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className={styles.pageWrap}>
      <nav className={styles.topBar}>
        <span className={styles.brand}>
          <span className={styles.brandAccent}>MOSS</span> Admin
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span className={styles.topBarRight}>Repository Gateway v1</span>
          <a href="/governance" style={{ fontSize: '0.8rem', color: '#60a5fa', textDecoration: 'none', fontWeight: 500 }}>
            Governance Dashboard →
          </a>
        </div>
      </nav>

      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>MOSS Repository Gateway v1</h1>
        <p className={styles.pageSubtitle}>
          Approved-only document storage. Submit, classify, version and retrieve knowledge assets
          from the MOSS local repository. Draft and review documents are validated but not stored
          in the official repository path.
        </p>
        <div className={styles.metaRow}>
          <HealthStatus />
        </div>
      </div>

      <main className={styles.main}>
        <div className={styles.columns}>
          <DocumentForm onSuccess={handleDocumentCreated} />
          <DocumentList refreshKey={refreshKey} onView={(id) => setViewingId(id)} />
        </div>
      </main>

      {viewingId && (
        <DocumentDetail documentId={viewingId} onClose={() => setViewingId(null)} />
      )}
    </div>
  );
}
