'use client';

import { useState } from 'react';
import OverviewTab from './OverviewTab';
import ProjectsTab from './ProjectsTab';
import ValidationTab from './ValidationTab';
import MasterIndexTab from './MasterIndexTab';
import VersionRegisterTab from './VersionRegisterTab';
import RelationshipsTab from './RelationshipsTab';
import AuditLogTab from './AuditLogTab';
import DemoSubmissionTab from './DemoSubmissionTab';
import styles from './GovernanceDashboard.module.css';

type TabId =
  | 'overview'
  | 'projects'
  | 'validation'
  | 'master-index'
  | 'version-register'
  | 'relationships'
  | 'audit-log'
  | 'demo-submission';

const TABS: { id: TabId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'projects', label: 'Projects' },
  { id: 'validation', label: 'Governance Validation' },
  { id: 'master-index', label: 'Master Document Index' },
  { id: 'version-register', label: 'Version Register' },
  { id: 'relationships', label: 'Document Relationships' },
  { id: 'audit-log', label: 'Audit Log' },
  { id: 'demo-submission', label: '🚀 Demo Submission' },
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
        {activeTab === 'validation' && <ValidationTab />}
        {activeTab === 'master-index' && <MasterIndexTab refreshSignal={refreshSignal} />}
        {activeTab === 'version-register' && <VersionRegisterTab refreshSignal={refreshSignal} />}
        {activeTab === 'relationships' && <RelationshipsTab refreshSignal={refreshSignal} />}
        {activeTab === 'audit-log' && <AuditLogTab refreshSignal={refreshSignal} />}
        {activeTab === 'demo-submission' && <DemoSubmissionTab onSubmitSuccess={handleSubmitSuccess} />}
      </div>
    </div>
  );
}
