'use client';

import DocumentForm from '../DocumentForm';
import styles from './GovernanceDashboard.module.css';

interface Props {
  onSubmitSuccess: () => void;
}

export default function SubmitDocumentTab({ onSubmitSuccess }: Props) {
  return (
    <div>
      <div className={styles.card} style={{ marginBottom: '1.25rem' }}>
        <div className={styles.sectionHeading}>Submit Document (v1 Form)</div>
        <p className={styles.sectionSubheading}>
          The original Repository Gateway v1 submission form. Submit documents with full metadata,
          module/chapter hierarchy, and content. Approved documents are stored in the repository;
          draft and review documents are validated but not stored.
        </p>
      </div>
      <DocumentForm onSuccess={onSubmitSuccess} />
    </div>
  );
}
