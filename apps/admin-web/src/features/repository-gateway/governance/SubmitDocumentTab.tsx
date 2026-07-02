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
        <div className={styles.sectionHeading}>Submit Document</div>
        <p className={styles.sectionSubheading}>
          Documents submitted here are sent into the Repository Gateway. Approved documents are validated,
          routed, stored, indexed, versioned, and audited automatically. Draft and review documents are
          validated but not stored in the official repository path.
        </p>
      </div>
      <DocumentForm onSuccess={onSubmitSuccess} />
    </div>
  );
}
