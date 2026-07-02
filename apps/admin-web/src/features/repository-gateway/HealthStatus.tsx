'use client';

import { useEffect, useState } from 'react';
import { checkApiHealth } from '@/lib/api';

type HealthState = 'checking' | 'online' | 'offline';

export default function HealthStatus() {
  const [health, setHealth] = useState<HealthState>('checking');

  useEffect(() => {
    checkApiHealth()
      .then(() => setHealth('online'))
      .catch(() => setHealth('offline'));
  }, []);

  const dotClass =
    health === 'online' ? 'bg-emerald-500' : health === 'offline' ? 'bg-red-500' : 'bg-yellow-500';

  const label =
    health === 'online' ? 'API Online' : health === 'offline' ? 'API Offline' : 'Checking…';

  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-2 shadow-sm">
      <span className={`h-2 w-2 rounded-full ${dotClass}`} />
      <span className="text-sm font-medium text-gray-700">API Status</span>
      <span className="text-sm text-gray-600">{label}</span>
    </div>
  );
}
