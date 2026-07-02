'use client';

import { useState } from 'react';
import DocumentList from '../DocumentList';
import DocumentDetail from '../DocumentDetail';
import styles from './GovernanceDashboard.module.css';

interface Props {
  refreshSignal?: number;
}

export default function DocumentsTab({ refreshSignal }: Props) {
  const [viewingId, setViewingId] = useState<string | null>(null);

  return (
    <div>
      <div className={styles.card} style={{ marginBottom: '1.25rem' }}>
        <div className={styles.sectionHeading}>Documents (v1 List)</div>
        <p className={styles.sectionSubheading}>
          Search and browse all documents submitted through the Repository Gateway. Filter by code,
          title, module, type, version, source, or tag. Click "View" to see full document details.
        </p>
      </div>
      <DocumentList refreshKey={refreshSignal ?? 0} onView={(id) => setViewingId(id)} />
      {viewingId && <DocumentDetail documentId={viewingId} onClose={() => setViewingId(null)} />}
    </div>
  );
}
