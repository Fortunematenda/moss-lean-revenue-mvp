'use client';

import { useCallback, useEffect, useState } from 'react';
import { listRepositoryDocuments } from '@/lib/api';
import type { DocumentFilterParams, RepositoryDocumentMetadata } from './types';
import styles from './DocumentList.module.css';

interface Props {
  refreshKey: number;
  onView: (documentId: string) => void;
}

const EMPTY_FILTERS: DocumentFilterParams = {
  documentCode: '',
  documentTitle: '',
  moduleCode: '',
  documentType: '',
  version: '',
  sourcePlatform: '',
  tag: '',
};

export default function DocumentList({ refreshKey, onView }: Props) {
  const [filters, setFilters] = useState<DocumentFilterParams>(EMPTY_FILTERS);
  const [docs, setDocs] = useState<RepositoryDocumentMetadata[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setFilter = (key: keyof DocumentFilterParams) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setFilters((prev) => ({ ...prev, [key]: e.target.value }));

  const doSearch = useCallback(async (activeFilters: DocumentFilterParams) => {
    setLoading(true);
    setError(null);
    try {
      const res = await listRepositoryDocuments(activeFilters);
      const list = res.data?.documents ?? [];
      const count = res.data?.total ?? list.length;
      const sorted = list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setDocs(sorted);
      setTotal(count);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load documents');
      setDocs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    doSearch(EMPTY_FILTERS);
  }, [refreshKey, doSearch]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    doSearch(filters);
  };

  const handleClear = () => {
    setFilters(EMPTY_FILTERS);
    doSearch(EMPTY_FILTERS);
  };

  const statusClass = (s: string) => {
    if (s === 'approved') return styles.approved;
    if (s === 'draft') return styles.draft;
    if (s === 'review') return styles.review;
    return styles.archived;
  };

  return (
    <div className={styles.card}>
      <h2 className={styles.cardTitle}>Documents</h2>

      <form onSubmit={handleSearch}>
        <div className={styles.filterGrid}>
          <input className={styles.filterInput} placeholder="Document Code" value={filters.documentCode ?? ''} onChange={setFilter('documentCode')} />
          <input className={styles.filterInput} placeholder="Title (partial)" value={filters.documentTitle ?? ''} onChange={setFilter('documentTitle')} />
          <input className={styles.filterInput} placeholder="Module Code" value={filters.moduleCode ?? ''} onChange={setFilter('moduleCode')} />
          <input className={styles.filterInput} placeholder="Document Type" value={filters.documentType ?? ''} onChange={setFilter('documentType')} />
          <input className={styles.filterInput} placeholder="Version" value={filters.version ?? ''} onChange={setFilter('version')} />
          <input className={styles.filterInput} placeholder="Source Platform" value={filters.sourcePlatform ?? ''} onChange={setFilter('sourcePlatform')} />
          <input className={styles.filterInput} placeholder="Tag" value={filters.tag ?? ''} onChange={setFilter('tag')} />
        </div>
        <div className={styles.filterActions}>
          <button type="submit" className={styles.searchBtn} disabled={loading}>
            {loading ? 'Searching…' : 'Search'}
          </button>
          <button type="button" className={styles.clearBtn} onClick={handleClear}>
            Clear
          </button>
        </div>
      </form>

      {error && <div className={styles.errorBox}>{error}</div>}

      {!error && (
        <div className={styles.statusBar}>
          {loading ? 'Loading…' : `${total} document${total !== 1 ? 's' : ''} found`}
        </div>
      )}

      {!loading && !error && docs.length === 0 && (
        <div className={styles.empty}>No documents found. Submit an approved document to get started.</div>
      )}

      {docs.length > 0 && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Document ID</th>
                <th>Title</th>
                <th>Code</th>
                <th>Version</th>
                <th>Status</th>
                <th>Source</th>
                <th>Date Added</th>
                <th>Storage Path</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {docs.map((doc, index) => (
                <tr key={`${doc.documentId}-${doc.createdAt}-${index}`}>
                  <td title={doc.documentId}><span className={styles.idCode}>{doc.documentId}</span></td>
                  <td title={doc.documentTitle}>{doc.documentTitle}</td>
                  <td title={doc.documentCode}>{doc.documentCode}</td>
                  <td>{doc.version}</td>
                  <td>
                    <span className={`${styles.badge} ${statusClass(doc.status)}`}>
                      {doc.status}
                    </span>
                  </td>
                  <td>{doc.sourcePlatform}</td>
                  <td>{new Date(doc.createdAt).toLocaleString()}</td>
                  <td><span className={styles.pathText} title={doc.storagePath}>{doc.storagePath}</span></td>
                  <td className={styles.actionCell}>
                    <button className={styles.viewBtn} onClick={() => onView(doc.documentId)}>
                      View →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
