'use client';

import { useState } from 'react';
import { createRepositoryDocument } from '@/lib/api';
import type { CreateRepositoryDocumentPayload, DocumentStatus, SourcePlatform } from './types';
import styles from './DocumentForm.module.css';

const today = new Date().toISOString().split('T')[0];

const DEFAULTS: CreateRepositoryDocumentPayload = {
  documentTitle: '',
  documentCode: '',
  projectName: 'MOSS Lean Revenue MVP',
  clientName: 'Physical Risk Consultancy',
  moduleCode: 'MOSS-CAT',
  moduleName: 'MOSS Catalogue',
  subModuleCode: '901',
  subModuleName: 'Revenue Generation MVP',
  chapterCode: 'revenue-generation-mvp',
  chapterName: 'Revenue Generation MVP',
  documentType: 'specification',
  version: 'v1.0',
  status: 'approved',
  sourcePlatform: 'chatgpt',
  createdBy: 'Fortune Matenda',
  approvedBy: 'Wayne Hermanson',
  dateCreated: today,
  dateApproved: today,
  tags: [],
  summary: '',
  documentContent: '',
};

interface Props {
  onSuccess: () => void;
}

export default function DocumentForm({ onSuccess }: Props) {
  const [form, setForm] = useState<CreateRepositoryDocumentPayload>(DEFAULTS);
  const [tagsInput, setTagsInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<{
    documentId?: string;
    storagePath?: string | null;
    message: string;
  } | null>(null);
  const [error, setError] = useState<{ message: string; errors?: string[] } | null>(null);

  const set = (field: keyof CreateRepositoryDocumentPayload) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccess(null);
    setError(null);

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload: CreateRepositoryDocumentPayload = { ...form, tags };

    try {
      const res = await createRepositoryDocument(payload);
      const inner = res.data;
      setSuccess({
        message: inner?.message ?? 'Document submitted successfully.',
        documentId: inner?.document?.documentId,
        storagePath: inner?.document?.storagePath ?? null,
      });
      onSuccess();
    } catch (err: unknown) {
      // NestJS BadRequestException with object payload produces:
      // { statusCode: 400, message: { message: "...", errors: [...] } }
      const raw = err as {
        status?: number;
        body?: {
          statusCode?: number;
          message?: string | { message?: string; errors?: string[] };
          errors?: string[];
        };
      };
      if (raw?.body) {
        const msg = raw.body.message;
        const inner = typeof msg === 'object' ? msg : null;
        const topErrors: string[] = Array.isArray(raw.body.errors) ? raw.body.errors : [];
        const innerErrors: string[] = Array.isArray(inner?.errors) ? (inner!.errors as string[]) : [];
        const errs = innerErrors.length > 0 ? innerErrors : topErrors;
        setError({
          message: inner?.message ?? (typeof msg === 'string' ? msg : 'Submission failed.'),
          errors: errs.length > 0 ? errs : undefined,
        });
      } else {
        setError({ message: String(err) });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(DEFAULTS);
    setTagsInput('');
    setSuccess(null);
    setError(null);
  };

  return (
    <div className={styles.card}>
      <h2 className={styles.cardTitle}>Submit Document</h2>
      <form onSubmit={handleSubmit}>
        <div className={styles.grid}>

          <div className={styles.field}>
            <label className={styles.label}>Document Title <span className={styles.required}>*</span></label>
            <input className={styles.input} value={form.documentTitle} onChange={set('documentTitle')} placeholder="e.g. Revenue Generation MVP Spec" required />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Document Code <span className={styles.required}>*</span></label>
            <input className={styles.input} value={form.documentCode} onChange={set('documentCode')} placeholder="e.g. MOSS-CAT-901-SPEC-001" required />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Project Name <span className={styles.required}>*</span></label>
            <input className={styles.input} value={form.projectName} onChange={set('projectName')} required />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Client Name <span className={styles.required}>*</span></label>
            <input className={styles.input} value={form.clientName} onChange={set('clientName')} required />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Module Code <span className={styles.required}>*</span></label>
            <input className={styles.input} value={form.moduleCode} onChange={set('moduleCode')} required />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Module Name <span className={styles.required}>*</span></label>
            <input className={styles.input} value={form.moduleName} onChange={set('moduleName')} required />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Sub-Module Code <span className={styles.required}>*</span></label>
            <input className={styles.input} value={form.subModuleCode} onChange={set('subModuleCode')} required />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Sub-Module Name <span className={styles.required}>*</span></label>
            <input className={styles.input} value={form.subModuleName} onChange={set('subModuleName')} required />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Chapter Code <span className={styles.required}>*</span></label>
            <input className={styles.input} value={form.chapterCode} onChange={set('chapterCode')} required />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Chapter Name <span className={styles.required}>*</span></label>
            <input className={styles.input} value={form.chapterName} onChange={set('chapterName')} required />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Document Type <span className={styles.required}>*</span></label>
            <input className={styles.input} value={form.documentType} onChange={set('documentType')} placeholder="e.g. specification, guide, report" required />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Version <span className={styles.required}>*</span></label>
            <input className={styles.input} value={form.version} onChange={set('version')} placeholder="e.g. v1.0" required />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Status <span className={styles.required}>*</span></label>
            <select className={styles.select} value={form.status} onChange={set('status')}>
              <option value="draft">draft</option>
              <option value="review">review</option>
              <option value="approved">approved</option>
              <option value="archived">archived</option>
            </select>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Source Platform <span className={styles.required}>*</span></label>
            <select className={styles.select} value={form.sourcePlatform} onChange={(e) => setForm((p) => ({ ...p, sourcePlatform: e.target.value as SourcePlatform }))}>
              <option value="chatgpt">chatgpt</option>
              <option value="claude">claude</option>
              <option value="gemini">gemini</option>
              <option value="manual">manual</option>
              <option value="other">other</option>
            </select>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Created By <span className={styles.required}>*</span></label>
            <input className={styles.input} value={form.createdBy} onChange={set('createdBy')} required />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Approved By</label>
            <input className={styles.input} value={form.approvedBy ?? ''} onChange={set('approvedBy')} placeholder="Required if approved" />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Date Created <span className={styles.required}>*</span></label>
            <input className={styles.input} type="date" value={form.dateCreated} onChange={set('dateCreated')} required />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Date Approved</label>
            <input className={styles.input} type="date" value={form.dateApproved ?? ''} onChange={set('dateApproved')} />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Tags</label>
            <input className={styles.input} value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} placeholder="Comma-separated: revenue, mvp, spec" />
          </div>

          <div className={`${styles.field} ${styles.fullWidth}`}>
            <label className={styles.label}>Summary <span className={styles.required}>*</span></label>
            <input className={styles.input} value={form.summary} onChange={set('summary')} placeholder="One-line summary of the document" required />
          </div>

          <div className={`${styles.field} ${styles.fullWidth}`}>
            <label className={styles.label}>Document Content {form.status === 'approved' && <span className={styles.required}>*</span>}</label>
            <textarea
              className={styles.textarea}
              value={form.documentContent ?? ''}
              onChange={set('documentContent')}
              placeholder="Paste the full document content in Markdown format…"
            />
          </div>
        </div>

        <div className={styles.actions}>
          <button type="submit" className={styles.submitBtn} disabled={submitting}>
            {submitting ? 'Submitting…' : 'Submit Document'}
          </button>
          <button type="button" className={styles.resetBtn} onClick={handleReset}>
            Reset
          </button>
        </div>
      </form>

      {success && (
        <div className={styles.successBox}>
          <div className={styles.successTitle}>✓ {success.message}</div>
          {success.documentId && (
            <div className={styles.metaRow}>
              <span className={styles.metaKey}>Document ID: </span>
              <code>{success.documentId}</code>
            </div>
          )}
          {success.storagePath && (
            <div className={styles.metaRow}>
              <span className={styles.metaKey}>Storage Path: </span>
              <span className={styles.pathCode}>{success.storagePath}</span>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className={styles.errorBox}>
          <div className={styles.successTitle}>✗ {error.message}</div>
          {error.errors && error.errors.length > 0 && (
            <ul className={styles.errorList}>
              {error.errors.map((e, i) => <li key={i}>{e}</li>)}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
