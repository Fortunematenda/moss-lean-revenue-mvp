'use client';

import { useState } from 'react';
import { createRepositoryDocument } from '@/lib/api';
import type { CreateDocumentResponse } from '../types';
import type { ApiResponse } from '../types';
import styles from './GovernanceDashboard.module.css';

const DOCUMENT_TYPES = [
  'specification', 'decision-record', 'standard-operating-procedure',
  'methodology', 'report', 'policy', 'framework', 'guide', 'template',
  'training-material', 'reference', 'checklist', 'other',
];

const RELATIONSHIP_TYPES = [
  'references', 'depends_on', 'supersedes', 'related_to',
  'implements', 'governs', 'supports', 'derives_from',
  'records_decision_for', 'documents_change_for',
];

interface FormValues {
  projectId: string;
  documentTitle: string;
  documentCode: string;
  moduleCode: string;
  moduleName: string;
  subModuleCode: string;
  subModuleName: string;
  chapterCode: string;
  chapterName: string;
  documentType: string;
  version: string;
  status: string;
  sourcePlatform: string;
  fileType: string;
  createdBy: string;
  approvedBy: string;
  dateCreated: string;
  dateApproved: string;
  tags: string;
  summary: string;
  documentContent: string;
  relTargetCode: string;
  relTargetVersion: string;
  relType: string;
  relReason: string;
}

interface SubmitResult {
  status: 'success' | 'error' | 'conflict';
  message: string;
  documentId?: string;
  storagePath?: string;
  indexUpdated?: boolean;
  versionRegisterUpdated?: boolean;
  relationshipsUpdated?: boolean;
  auditLogged?: boolean;
}

interface FormErrors {
  [key: string]: string;
}

const DEFAULT: FormValues = {
  projectId: 'physical-risk-moss',
  documentTitle: '',
  documentCode: '',
  moduleCode: '',
  moduleName: '',
  subModuleCode: '',
  subModuleName: '',
  chapterCode: '',
  chapterName: '',
  documentType: 'specification',
  version: 'v1.0',
  status: 'approved',
  sourcePlatform: 'manual',
  fileType: 'md',
  createdBy: '',
  approvedBy: '',
  dateCreated: new Date().toISOString().slice(0, 10),
  dateApproved: new Date().toISOString().slice(0, 10),
  tags: '',
  summary: '',
  documentContent: '',
  relTargetCode: '',
  relTargetVersion: '',
  relType: '',
  relReason: '',
};

interface Props {
  onSubmitSuccess: () => void;
}

function validate(f: FormValues): FormErrors {
  const err: FormErrors = {};
  if (!f.documentTitle.trim()) err.documentTitle = 'Title is required.';
  if (!f.documentCode.trim()) err.documentCode = 'Document code is required.';
  else if (!/^[A-Z0-9][A-Z0-9\-]+$/.test(f.documentCode.trim()))
    err.documentCode = 'Use uppercase letters, numbers, and hyphens only (e.g. MOSS-SPEC-001).';
  if (!f.moduleCode.trim()) err.moduleCode = 'Module code is required.';
  if (!f.moduleName.trim()) err.moduleName = 'Module name is required.';
  if (!f.subModuleCode.trim()) err.subModuleCode = 'Sub-module code is required.';
  if (!f.subModuleName.trim()) err.subModuleName = 'Sub-module name is required.';
  if (!f.chapterCode.trim()) err.chapterCode = 'Chapter code is required.';
  if (!f.chapterName.trim()) err.chapterName = 'Chapter name is required.';
  if (!f.version.trim()) err.version = 'Version is required (e.g. v1.0).';
  if (!f.createdBy.trim()) err.createdBy = 'Author is required.';
  if (!f.summary.trim()) err.summary = 'Summary is required.';
  if (f.status === 'approved' && !f.documentContent.trim())
    err.documentContent = 'Document content is required for approved documents.';
  if (f.status === 'approved' && !f.approvedBy.trim())
    err.approvedBy = 'Approved by is required when status is approved.';
  if ((f.relTargetCode || f.relTargetVersion || f.relType) && !f.relType)
    err.relType = 'Relationship type is required when adding a relationship.';
  if ((f.relTargetCode || f.relTargetVersion || f.relType) && !f.relTargetCode)
    err.relTargetCode = 'Target document code is required when adding a relationship.';
  return err;
}

export default function CustomDocumentForm({ onSubmitSuccess }: Props) {
  const [form, setForm] = useState<FormValues>(DEFAULT);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);

  const set = (field: keyof FormValues) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((err) => { const next = { ...err }; delete next[field]; return next; });
  };

  const reset = () => {
    setForm(DEFAULT);
    setErrors({});
    setResult(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    setResult(null);

    const hasRelationship = form.relTargetCode.trim() && form.relType.trim();
    const payload = {
      projectId: form.projectId,
      documentTitle: form.documentTitle.trim(),
      documentCode: form.documentCode.trim().toUpperCase(),
      projectName: 'MOSS Lean Revenue MVP',
      clientName: 'Physical Risk Consultancy',
      moduleCode: form.moduleCode.trim(),
      moduleName: form.moduleName.trim(),
      subModuleCode: form.subModuleCode.trim(),
      subModuleName: form.subModuleName.trim(),
      chapterCode: form.chapterCode.trim(),
      chapterName: form.chapterName.trim(),
      documentType: form.documentType,
      version: form.version.trim(),
      status: form.status as 'draft' | 'review' | 'approved' | 'archived',
      sourcePlatform: form.sourcePlatform as 'chatgpt' | 'claude' | 'gemini' | 'manual' | 'other',
      fileType: form.fileType,
      createdBy: form.createdBy.trim(),
      approvedBy: form.approvedBy.trim() || undefined,
      dateCreated: form.dateCreated,
      dateApproved: form.dateApproved || undefined,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      summary: form.summary.trim(),
      documentContent: form.documentContent.trim() || undefined,
      ...(hasRelationship && {
        relationships: [{
          targetDocumentCode: form.relTargetCode.trim(),
          targetVersion: form.relTargetVersion.trim() || 'v1.0',
          relationshipType: form.relType,
          relationshipReason: form.relReason.trim() || undefined,
        }],
      }),
    };

    try {
      const res: ApiResponse<CreateDocumentResponse> = await createRepositoryDocument(
        payload as Parameters<typeof createRepositoryDocument>[0]
      );
      const data = res.data;
      setResult({
        status: 'success',
        message: data?.message ?? 'Document submitted successfully.',
        documentId: data?.document?.documentId ?? data?.document?.id,
        storagePath: data?.storedFiles?.documentPath,
        indexUpdated: data?.indexUpdated,
        versionRegisterUpdated: data?.versionRegisterUpdated,
        relationshipsUpdated: data?.relationshipsUpdated,
        auditLogged: data?.auditLogged,
      });
      onSubmitSuccess();
    } catch (err: unknown) {
      const e = err as { status?: number; body?: { message?: string; error?: string } };
      if (e?.status === 409) {
        setResult({
          status: 'conflict',
          message: 'This approved document version already exists in the repository. Duplicate protection is working correctly — approved versions are immutable.',
        });
      } else {
        setResult({
          status: 'error',
          message: e?.body?.message ?? e?.body?.error ?? (err instanceof Error ? err.message : 'Submission failed.'),
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const isApproved = form.status === 'approved';

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className={styles.infoCallout}>
        ℹ This form submits directly to the Repository Gateway API at{' '}
        <code>POST /api/repository-gateway/documents</code>. The document is validated,
        routed via the Project Registry, stored at the correct path, and governance records
        (Master Index, Version Register, Audit Log) are updated automatically.
      </div>

      {/* ── Document Identity ── */}
      <div className={styles.sectionHeading}>Document Identity</div>
      <p className={styles.sectionSubheading}>Core document metadata used for routing and storage.</p>
      <div className={styles.formGrid}>
        <div className={styles.formGroup}>
          <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Document Title</label>
          <input className={styles.formInput} value={form.documentTitle} onChange={set('documentTitle')}
            placeholder="e.g. Physical Risk Methodology v3" />
          {errors.documentTitle && <span className={styles.formError}>{errors.documentTitle}</span>}
        </div>
        <div className={styles.formGroup}>
          <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Document Code</label>
          <input className={styles.formInput} value={form.documentCode} onChange={set('documentCode')}
            placeholder="e.g. MOSS-METH-001" style={{ textTransform: 'uppercase' }} />
          <span className={styles.formHint}>Uppercase, hyphens only (e.g. MOSS-METH-001)</span>
          {errors.documentCode && <span className={styles.formError}>{errors.documentCode}</span>}
        </div>
        <div className={styles.formGroup}>
          <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Document Type</label>
          <select className={styles.formSelect} value={form.documentType} onChange={set('documentType')}>
            {DOCUMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className={styles.formGroup}>
          <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Version</label>
          <input className={styles.formInput} value={form.version} onChange={set('version')}
            placeholder="e.g. v1.0" />
          {errors.version && <span className={styles.formError}>{errors.version}</span>}
        </div>
        <div className={styles.formGroup}>
          <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Status</label>
          <select className={styles.formSelect} value={form.status} onChange={set('status')}>
            <option value="draft">draft</option>
            <option value="review">review</option>
            <option value="approved">approved</option>
            <option value="archived">archived</option>
          </select>
          {form.status !== 'approved' && (
            <span className={styles.formHint}>Only <strong>approved</strong> documents are stored in the repository.</span>
          )}
        </div>
        <div className={styles.formGroup}>
          <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Source Platform</label>
          <select className={styles.formSelect} value={form.sourcePlatform} onChange={set('sourcePlatform')}>
            <option value="chatgpt">chatgpt</option>
            <option value="claude">claude</option>
            <option value="gemini">gemini</option>
            <option value="microsoft-word">microsoft-word</option>
            <option value="local-folder">local-folder</option>
            <option value="website-workflow">website-workflow</option>
            <option value="manual">manual</option>
          </select>
        </div>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>File Type</label>
          <select className={styles.formSelect} value={form.fileType} onChange={set('fileType')}>
            <option value="md">md</option>
            <option value="json">json</option>
            <option value="docx">docx</option>
            <option value="pdf">pdf</option>
            <option value="txt">txt</option>
          </select>
        </div>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Project ID</label>
          <input className={styles.formInput} value={form.projectId} onChange={set('projectId')} />
          <span className={styles.formHint}>Must match a project in the Project Registry.</span>
        </div>
      </div>

      <hr className={styles.divider} />

      {/* ── Module / Chapter Hierarchy ── */}
      <div className={styles.sectionHeading}>Module &amp; Chapter Hierarchy</div>
      <p className={styles.sectionSubheading}>Used for document classification and routing context.</p>
      <div className={styles.formGrid}>
        <div className={styles.formGroup}>
          <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Module Code</label>
          <input className={styles.formInput} value={form.moduleCode} onChange={set('moduleCode')}
            placeholder="e.g. MOSS-PHYS" />
          {errors.moduleCode && <span className={styles.formError}>{errors.moduleCode}</span>}
        </div>
        <div className={styles.formGroup}>
          <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Module Name</label>
          <input className={styles.formInput} value={form.moduleName} onChange={set('moduleName')}
            placeholder="e.g. Physical Risk Module" />
          {errors.moduleName && <span className={styles.formError}>{errors.moduleName}</span>}
        </div>
        <div className={styles.formGroup}>
          <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Sub-Module Code</label>
          <input className={styles.formInput} value={form.subModuleCode} onChange={set('subModuleCode')}
            placeholder="e.g. 001" />
          {errors.subModuleCode && <span className={styles.formError}>{errors.subModuleCode}</span>}
        </div>
        <div className={styles.formGroup}>
          <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Sub-Module Name</label>
          <input className={styles.formInput} value={form.subModuleName} onChange={set('subModuleName')}
            placeholder="e.g. Methodology" />
          {errors.subModuleName && <span className={styles.formError}>{errors.subModuleName}</span>}
        </div>
        <div className={styles.formGroup}>
          <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Chapter Code</label>
          <input className={styles.formInput} value={form.chapterCode} onChange={set('chapterCode')}
            placeholder="e.g. phys-risk-meth" />
          {errors.chapterCode && <span className={styles.formError}>{errors.chapterCode}</span>}
        </div>
        <div className={styles.formGroup}>
          <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Chapter Name</label>
          <input className={styles.formInput} value={form.chapterName} onChange={set('chapterName')}
            placeholder="e.g. Physical Risk Methodology Chapter" />
          {errors.chapterName && <span className={styles.formError}>{errors.chapterName}</span>}
        </div>
      </div>

      <hr className={styles.divider} />

      {/* ── Authorship ── */}
      <div className={styles.sectionHeading}>Authorship &amp; Dates</div>
      <div className={styles.formGrid}>
        <div className={styles.formGroup}>
          <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Created By</label>
          <input className={styles.formInput} value={form.createdBy} onChange={set('createdBy')}
            placeholder="e.g. Wayne Smith" />
          {errors.createdBy && <span className={styles.formError}>{errors.createdBy}</span>}
        </div>
        <div className={styles.formGroup}>
          <label className={`${styles.formLabel} ${isApproved ? styles.formLabelRequired : ''}`}>Approved By</label>
          <input className={styles.formInput} value={form.approvedBy} onChange={set('approvedBy')}
            placeholder="e.g. Wayne Smith" disabled={!isApproved} />
          {errors.approvedBy && <span className={styles.formError}>{errors.approvedBy}</span>}
        </div>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Date Created</label>
          <input className={styles.formInput} type="date" value={form.dateCreated} onChange={set('dateCreated')} />
        </div>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Date Approved</label>
          <input className={styles.formInput} type="date" value={form.dateApproved} onChange={set('dateApproved')}
            disabled={!isApproved} />
        </div>
        <div className={`${styles.formGroup} ${styles.formGridFull}`}>
          <label className={styles.formLabel}>Tags</label>
          <input className={styles.formInput} value={form.tags} onChange={set('tags')}
            placeholder="comma-separated, e.g. methodology, physical-risk, climate" />
          <span className={styles.formHint}>Comma-separated. Optional.</span>
        </div>
        <div className={`${styles.formGroup} ${styles.formGridFull}`}>
          <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Summary</label>
          <input className={styles.formInput} value={form.summary} onChange={set('summary')}
            placeholder="One-sentence description of this document" />
          {errors.summary && <span className={styles.formError}>{errors.summary}</span>}
        </div>
      </div>

      <hr className={styles.divider} />

      {/* ── Document Content ── */}
      <div className={styles.sectionHeading}>Document Content</div>
      <p className={styles.sectionSubheading}>
        {isApproved
          ? 'Required for approved documents. Markdown supported.'
          : 'Optional for draft and review documents. Markdown supported.'}
      </p>
      <div className={styles.formGroup}>
        <label className={`${styles.formLabel} ${isApproved ? styles.formLabelRequired : ''}`}>
          Document Content
        </label>
        <textarea className={styles.formTextarea} value={form.documentContent} onChange={set('documentContent')}
          rows={8} placeholder="# Document Title&#10;&#10;## Section 1&#10;&#10;Content here..." />
        {errors.documentContent && <span className={styles.formError}>{errors.documentContent}</span>}
      </div>

      <hr className={styles.divider} />

      {/* ── Optional Relationship ── */}
      <div className={styles.sectionHeading}>Document Relationship <span style={{ fontWeight: 400, color: '#6b7280', fontSize: '0.82rem' }}>(optional)</span></div>
      <p className={styles.sectionSubheading}>
        Link this document to another. The target document must already exist in the Master Document Index for enrichment.
      </p>
      <div className={styles.formGrid}>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Target Document Code</label>
          <input className={styles.formInput} value={form.relTargetCode} onChange={set('relTargetCode')}
            placeholder="e.g. MOSS-DEC-001" />
          {errors.relTargetCode && <span className={styles.formError}>{errors.relTargetCode}</span>}
        </div>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Target Version</label>
          <input className={styles.formInput} value={form.relTargetVersion} onChange={set('relTargetVersion')}
            placeholder="e.g. v1.0" />
        </div>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Relationship Type</label>
          <select className={styles.formSelect} value={form.relType} onChange={set('relType')}>
            <option value="">— none —</option>
            {RELATIONSHIP_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          {errors.relType && <span className={styles.formError}>{errors.relType}</span>}
        </div>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Relationship Reason</label>
          <input className={styles.formInput} value={form.relReason} onChange={set('relReason')}
            placeholder="e.g. This specification implements the decision in MOSS-DEC-001" />
        </div>
      </div>

      <hr className={styles.divider} />

      {/* ── Actions ── */}
      <div className={styles.formActions}>
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={submitting}>
          {submitting ? 'Submitting…' : 'Submit Document'}
        </button>
        <button type="button" className={styles.btn} onClick={reset} disabled={submitting}>
          Reset Form
        </button>
        {form.status !== 'approved' && (
          <span style={{ fontSize: '0.78rem', color: '#9ca3af' }}>
            ℹ Draft and review documents are validated but not stored in the repository.
          </span>
        )}
      </div>

      {/* ── Result ── */}
      {result && (
        <div className={`${styles.resultBox} ${
          result.status === 'success' ? styles.resultSuccess :
          result.status === 'conflict' ? styles.resultConflict :
          styles.resultError
        }`} style={{ marginTop: '1.25rem' }}>
          <div className={styles.resultTitle}>
            {result.status === 'success' ? '✓ Document Submitted Successfully' :
             result.status === 'conflict' ? '⚠ Duplicate Version Protected' :
             '✗ Submission Failed'}
          </div>
          <div style={{ fontSize: '0.82rem', marginBottom: '0.5rem' }}>{result.message}</div>
          {result.documentId && (
            <div className={styles.mono} style={{ fontSize: '0.75rem', marginBottom: '0.3rem' }}>
              Document ID: {result.documentId}
            </div>
          )}
          {result.storagePath && (
            <div className={styles.mono} style={{ fontSize: '0.72rem', color: '#374151', wordBreak: 'break-all' }}>
              Stored at: {result.storagePath}
            </div>
          )}
          {result.status === 'success' && (
            <div style={{ marginTop: '0.6rem', display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              {result.indexUpdated && <span className={`${styles.badge} ${styles.badgeGreen}`}>Master Index ✓</span>}
              {result.versionRegisterUpdated && <span className={`${styles.badge} ${styles.badgeGreen}`}>Version Register ✓</span>}
              {result.relationshipsUpdated && <span className={`${styles.badge} ${styles.badgePurple}`}>Relationships ✓</span>}
              {result.auditLogged && <span className={`${styles.badge} ${styles.badgeBlue}`}>Audit Log ✓</span>}
            </div>
          )}
        </div>
      )}
    </form>
  );
}
