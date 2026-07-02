'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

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
  { id: 'developer-demo', label: 'Developer Demo' },
];

interface Props {
  children: React.ReactNode;
  activeTab: TabId;
  onTabChange: (tabId: TabId) => void;
}

function DashboardLayoutContent({ children, activeTab, onTabChange }: Props) {
  const handleTabChange = (tabId: TabId) => {
    onTabChange(tabId);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tabId);
    window.history.replaceState({}, '', url.toString());
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-40 h-screen w-72 bg-slate-900 text-white">
        <div className="flex h-full flex-col">
          {/* Brand */}
          <div className="border-b border-slate-700 p-6">
            <h1 className="text-xl font-bold">
              <span className="text-blue-400">MOSS</span> Admin
            </h1>
            <p className="mt-1 text-xs text-white">Repository Gateway</p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4">
            <ul className="space-y-1">
              {TABS.map((tab) => (
                <li key={tab.id}>
                  <button
                    onClick={() => handleTabChange(tab.id)}
                    className={`w-full rounded-lg px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-600 text-white'
                        : 'text-white hover:bg-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Footer */}
          <div className="border-t border-slate-700 p-4">
            <p className="text-xs text-white">v1.0.0</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-72">
        {/* Header */}
        <header className="bg-white border-b border-slate-200">
          <div className="flex items-center justify-between px-8 py-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">MOSS Repository Gateway</h2>
              <p className="mt-1 text-sm text-gray-600">
                Validate, route, store, index, version, relate, and audit approved project documents.
              </p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>
        </header>

        {/* Content */}
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}

export default function DashboardLayout(props: Props) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DashboardLayoutContent {...props} />
    </Suspense>
  );
}
