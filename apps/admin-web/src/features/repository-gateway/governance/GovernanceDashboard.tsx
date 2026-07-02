'use client';

import { useState } from 'react';
import OverviewTab from './OverviewTab';
import ProjectsTab from './ProjectsTab';
import SubmitDocumentTab from './SubmitDocumentTab';
import DemoSubmissionTab from './DemoSubmissionTab';
import DocumentsTab from './DocumentsTab';
import MasterIndexTab from './MasterIndexTab';
import VersionRegisterTab from './VersionRegisterTab';
import RelationshipsTab from './RelationshipsTab';
import AuditLogTab from './AuditLogTab';
import ValidationTab from './ValidationTab';
import styles from './GovernanceDashboard.module.css';

type TabId =
  | 'overview'
  | 'projects'
  | 'submit-document'
  | 'demo-submission'
  | 'documents'
  | 'master-index'
  | 'version-register'
  | 'relationships'
  | 'audit-log'
  | 'validation';

const TABS: { id: TabId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'projects', label: 'Projects' },
  { id: 'submit-document', label: 'Submit Document' },
  { id: 'demo-submission', label: '🚀 Demo Submission' },
  { id: 'documents', label: 'Documents' },
  { id: 'master-index', label: 'Master Document Index' },
  { id: 'version-register', label: 'Version Register' },
  { id: 'relationships', label: 'Document Relationships' },
  { id: 'audit-log', label: 'Audit Log' },
  { id: 'validation', label: 'Governance Validation' },
];

export default function GovernanceDashboard() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [refreshSignal, setRefreshSignal] = useState(0);

  const handleSubmitSuccess = () => {
    setRefreshSignal((s) => s + 1);
  };

  return (
    <div className={styles.wrap}>
      <nav className={styles.topBar}>
        <span className={styles.brand}>
          <span className={styles.brandAccent}>MOSS</span> Admin
        </span>
        <div className={styles.topBarNav}>
          <a href="/" className={styles.topBarLink}>Repository Gateway v1</a>
          <span className={styles.topBarCurrent}>Governance Dashboard</span>
        </div>
      </nav>

      <div className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.headerTop}>
            <h1 className={styles.pageTitle}>Repository Gateway — Governance Dashboard</h1>
          </div>
          <p className={styles.pageSub}>
            Inspect governance state, verify the Project Registry, and submit demo documents — all without PowerShell.
          </p>
          <div className={styles.tabs}>
            {TABS.map((t) => (
              <button
                key={t.id}
                className={`${styles.tab} ${activeTab === t.id ? styles.tabActive : ''}`}
                onClick={() => setActiveTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.body}>
        {activeTab === 'overview' && <OverviewTab />}
        {activeTab === 'projects' && <ProjectsTab />}
        {activeTab === 'submit-document' && <SubmitDocumentTab onSubmitSuccess={handleSubmitSuccess} />}
        {activeTab === 'demo-submission' && <DemoSubmissionTab onSubmitSuccess={handleSubmitSuccess} />}
        {activeTab === 'documents' && <DocumentsTab refreshSignal={refreshSignal} />}
        {activeTab === 'master-index' && <MasterIndexTab refreshSignal={refreshSignal} />}
        {activeTab === 'version-register' && <VersionRegisterTab refreshSignal={refreshSignal} />}
        {activeTab === 'relationships' && <RelationshipsTab refreshSignal={refreshSignal} />}
        {activeTab === 'audit-log' && <AuditLogTab refreshSignal={refreshSignal} />}
        {activeTab === 'validation' && <ValidationTab />}
      </div>
    </div>
  );
}
