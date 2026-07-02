'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import OverviewTab from './OverviewTab';
import SubmitDocumentTab from './SubmitDocumentTab';
import DocumentsTab from './DocumentsTab';
import MasterIndexTab from './MasterIndexTab';
import VersionRegisterTab from './VersionRegisterTab';
import RelationshipsTab from './RelationshipsTab';
import AuditLogTab from './AuditLogTab';
import ValidationTab from './ValidationTab';
import DemoSubmissionTab from './DemoSubmissionTab';
import styles from './GovernanceDashboard.module.css';

type TabId =
  | 'overview'
  | 'submit-document'
  | 'documents'
  | 'master-index'
  | 'version-register'
  | 'relationships'
  | 'audit-log'
  | 'validation'
  | 'developer-demo';

const TABS: { id: TabId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'submit-document', label: 'Submit Document' },
  { id: 'documents', label: 'Documents' },
  { id: 'master-index', label: 'Master Document Index' },
  { id: 'version-register', label: 'Version Register' },
  { id: 'relationships', label: 'Document Relationships' },
  { id: 'audit-log', label: 'Audit Log' },
  { id: 'validation', label: 'Governance Validation' },
  { id: 'developer-demo', label: 'Developer Demo (Internal)' },
];

export default function GovernanceDashboard() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab') as TabId | null;
  const [activeTab, setActiveTab] = useState<TabId>(tabParam && TABS.some(t => t.id === tabParam) ? tabParam : 'overview');
  const [refreshSignal, setRefreshSignal] = useState(0);

  useEffect(() => {
    if (tabParam && TABS.some(t => t.id === tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const handleTabChange = (tabId: TabId) => {
    setActiveTab(tabId);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tabId);
    window.history.replaceState({}, '', url.toString());
  };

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
          <span className={styles.topBarCurrent}>Governance Dashboard</span>
        </div>
      </nav>

      <div className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.headerTop}>
            <h1 className={styles.pageTitle}>MOSS Repository Gateway — Governance Dashboard</h1>
          </div>
          <p className={styles.pageSub}>
            Inspect governance state, verify the Project Registry, and submit demo documents — all without PowerShell.
          </p>
          <div className={styles.tabs}>
            {TABS.map((t) => (
              <button
                key={t.id}
                className={`${styles.tab} ${activeTab === t.id ? styles.tabActive : ''}`}
                onClick={() => handleTabChange(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.body}>
        {activeTab === 'overview' && <OverviewTab />}
        {activeTab === 'submit-document' && <SubmitDocumentTab onSubmitSuccess={handleSubmitSuccess} />}
        {activeTab === 'documents' && <DocumentsTab refreshSignal={refreshSignal} />}
        {activeTab === 'master-index' && <MasterIndexTab refreshSignal={refreshSignal} />}
        {activeTab === 'version-register' && <VersionRegisterTab refreshSignal={refreshSignal} />}
        {activeTab === 'relationships' && <RelationshipsTab refreshSignal={refreshSignal} />}
        {activeTab === 'audit-log' && <AuditLogTab refreshSignal={refreshSignal} />}
        {activeTab === 'validation' && <ValidationTab />}
        {activeTab === 'developer-demo' && <DemoSubmissionTab onSubmitSuccess={handleSubmitSuccess} />}
      </div>
    </div>
  );
}
