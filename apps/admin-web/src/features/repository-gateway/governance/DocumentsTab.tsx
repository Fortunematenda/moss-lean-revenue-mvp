'use client';

import { useState } from 'react';
import DocumentList from '../DocumentList';
import DocumentDetail from '../DocumentDetail';

interface Props {
  refreshSignal?: number;
}

export default function DocumentsTab({ refreshSignal }: Props) {
  const [viewingId, setViewingId] = useState<string | null>(null);

  return (
    <div>
      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-2 text-lg font-semibold text-gray-900">Documents (v1 List)</h3>
        <p className="text-sm text-gray-600">
          Search and browse all documents submitted through the Repository Gateway. Filter by code,
          title, module, type, version, source, or tag. Click "View" to see full document details.
        </p>
      </div>
      <DocumentList refreshKey={refreshSignal ?? 0} onView={(id) => setViewingId(id)} />
      {viewingId && <DocumentDetail documentId={viewingId} onClose={() => setViewingId(null)} />}
    </div>
  );
}
