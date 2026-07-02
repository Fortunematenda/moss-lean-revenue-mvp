'use client';

import { useEffect, useState } from 'react';
import { checkApiHealth } from '@/lib/api';
import styles from './HealthStatus.module.css';

type HealthState = 'checking' | 'online' | 'offline';

export default function HealthStatus() {
  const [health, setHealth] = useState<HealthState>('checking');

  useEffect(() => {
    checkApiHealth()
      .then(() => setHealth('online'))
      .catch(() => setHealth('offline'));
  }, []);

  const dotClass =
    health === 'online' ? styles.online : health === 'offline' ? styles.offline : styles.checking;

  const label =
    health === 'online' ? 'API Online' : health === 'offline' ? 'API Offline' : 'Checking…';

  return (
    <div className={styles.card}>
      <span className={`${styles.dot} ${dotClass}`} />
      <span className={styles.label}>API Status</span>
      <span className={styles.status}>{label}</span>
    </div>
  );
}
