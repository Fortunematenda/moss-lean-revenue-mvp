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
import DashboardLayout from '@/components/layout/DashboardLayout';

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

export default function GovernanceDashboard() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab') as TabId | null;
  const [activeTab, setActiveTab] = useState<TabId>(tabParam ? tabParam : 'overview');
  const [refreshSignal, setRefreshSignal] = useState(0);

  useEffect(() => {
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const handleSubmitSuccess = () => {
    setRefreshSignal((s) => s + 1);
  };

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === 'overview' && <OverviewTab />}
      {activeTab === 'submit-document' && <SubmitDocumentTab onSubmitSuccess={handleSubmitSuccess} />}
      {activeTab === 'documents' && <DocumentsTab refreshSignal={refreshSignal} />}
      {activeTab === 'master-index' && <MasterIndexTab refreshSignal={refreshSignal} />}
      {activeTab === 'version-register' && <VersionRegisterTab refreshSignal={refreshSignal} />}
      {activeTab === 'relationships' && <RelationshipsTab refreshSignal={refreshSignal} />}
      {activeTab === 'audit-log' && <AuditLogTab refreshSignal={refreshSignal} />}
      {activeTab === 'validation' && <ValidationTab />}
      {activeTab === 'developer-demo' && <DemoSubmissionTab onSubmitSuccess={handleSubmitSuccess} />}
    </DashboardLayout>
  );
}
