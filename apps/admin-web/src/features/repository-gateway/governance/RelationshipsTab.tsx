'use client';

import { useEffect, useState } from 'react';
import { getDocumentRelationships } from '@/lib/api';
import type { DocumentRelationship, DocumentRelationshipsRegister } from '../governance-types';
import styles from './GovernanceDashboard.module.css';

const PROJECT_ID = 'physical-risk-moss';

const RELATIONSHIP_TYPES = [
  '', 'references', 'depends_on', 'supersedes', 'related_to',
  'implements', 'governs', 'supports', 'derives_from',
  'records_decision_for', 'documents_change_for',
];

function relTypeBadge(t: string): string {
  switch (t) {
    case 'implements': return styles.badgePurple;
    case 'depends_on': return styles.badgeOrange;
    case 'supersedes': return styles.badgeRed;
    case 'governs': return styles.badgeBlue;
    default: return styles.badgeGray;
  }
}

interface Props { refreshSignal?: number; }

export default function RelationshipsTab({ refreshSignal }: Props) {
  const [register, setRegister] = useState<DocumentRelationshipsRegister | null>(null);
  const [path, setPath] = useState('');
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [sourceFilter, setSourceFilter] = useState('');
  const [targetFilter, setTargetFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const load = async (source?: string, target?: string, type?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getDocumentRelationships(PROJECT_ID, {
        sourceDocumentCode: source || undefined,
        targetDocumentCode: target || undefined,
        relationshipType: type || undefined,
      });
      setRegister(res.register);
      setPath(res.path);
      setTotal(res.totalRelationships);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [refreshSignal]);

  const applyFilters = () => load(sourceFilter, targetFilter, typeFilter);
  const clearFilters = () => {
    setSourceFilter('');
    setTargetFilter('');
    setTypeFilter('');
    load();
  };

  return (
    <div>
      {error && <div className={styles.errorBanner}>⚠ {error}</div>}

      <div className={styles.filterRow}>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>Source Document Code</label>
          <input
            className={styles.filterInput}
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            placeholder="e.g. MOSS-DEMO-SPEC-001"
          />
        </div>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>Target Document Code</label>
          <input
            className={styles.filterInput}
            value={targetFilter}
            onChange={(e) => setTargetFilter(e.target.value)}
            placeholder="e.g. MOSS-DEMO-DEC-001"
          />
        </div>
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>Relationship Type</label>
          <select className={styles.filterSelect} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            {RELATIONSHIP_TYPES.map((t) => (
              <option key={t} value={t}>{t || 'All types'}</option>
            ))}
          </select>
        </div>
        <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={applyFilters} style={{ alignSelf: 'flex-end' }}>
          Filter
        </button>
        <button className={styles.btn} onClick={clearFilters} style={{ alignSelf: 'flex-end' }}>
          Clear
        </button>
        <button className={styles.btn} onClick={() => load(sourceFilter, targetFilter, typeFilter)} style={{ alignSelf: 'flex-end' }}>
          ↺ Refresh
        </button>
      </div>

      {path && <div className={styles.path}>📄 {path}</div>}

      {loading ? (
        <div className={styles.loading}>Loading relationships…</div>
      ) : !register || register.relationships.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>🔗</div>
          <div>No document relationships found.</div>
          <div style={{ fontSize: '0.8rem', marginTop: '0.4rem' }}>
            Submit a document with a <code>relationships</code> field to create links.
          </div>
        </div>
      ) : (
        <>
          <div style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '0.5rem' }}>
            Showing {register.relationships.length} of {total} relationship{total !== 1 ? 's' : ''}
          </div>
          <div className={styles.card} style={{ padding: 0 }}>
            <div style={{ overflowX: 'auto' }}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Source</th>
                    <th>Source Ver.</th>
                    <th>Type</th>
                    <th>Target</th>
                    <th>Target Ver.</th>
                    <th>Target Title</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {register.relationships.map((r: DocumentRelationship) => (
                    <tr key={r.relationshipId}>
                      <td><span className={styles.mono}>{r.sourceDocumentCode}</span></td>
                      <td><span className={`${styles.badge} ${styles.badgeBlue}`}>{r.sourceVersion}</span></td>
                      <td>
                        <span className={`${styles.badge} ${relTypeBadge(r.relationshipType)}`}>
                          {r.relationshipType}
                        </span>
                      </td>
                      <td><span className={styles.mono}>{r.targetDocumentCode}</span></td>
                      <td><span className={`${styles.badge} ${styles.badgeGray}`}>{r.targetVersion}</span></td>
                      <td style={{ maxWidth: '200px', fontSize: '0.78rem' }}>
                        {r.targetDocumentTitle ?? <span style={{ color: '#9ca3af' }}>—</span>}
                      </td>
                      <td style={{ fontSize: '0.75rem', color: '#9ca3af', whiteSpace: 'nowrap' }}>
                        {new Date(r.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
