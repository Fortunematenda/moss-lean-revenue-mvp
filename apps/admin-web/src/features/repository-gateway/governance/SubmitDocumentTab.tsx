'use client';

import { useState, useEffect } from 'react';
import { createRepositoryDocument } from '@/lib/api';
import type { CreateDocumentResponse } from '../types';
import type { ApiResponse } from '../types';
import styles from './GovernanceDashboard.module.css';

const DOCUMENT_CATEGORIES = [
  'Methodology', 'Specification', 'Decision Record', 'Standard Operating Procedure',
  'Report', 'Policy', 'Framework', 'Guide', 'Template', 'Training Material',
  'Reference', 'Checklist', 'Other',
];

const DOCUMENT_TYPES = [
  'specification', 'decision-record', 'standard-operating-procedure',
  'methodology', 'report', 'policy', 'framework', 'guide', 'template',
  'training-material', 'reference', 'checklist', 'other',
];

const DOCUMENT_TYPE_PREFIXES: Record<string, string> = {
  'specification': 'SPEC',
  'decision-record': 'ADR',
  'standard-operating-procedure': 'SOP',
  'methodology': 'METH',
  'report': 'RPT',
  'policy': 'POL',
  'framework': 'FWK',
  'guide': 'GUID',
  'template': 'TPL',
  'training-material': 'TRN',
  'reference': 'REF',
  'checklist': 'CHK',
  'other': 'DOC',
};

const SOURCES = [
  'chatgpt', 'claude', 'gemini', 'manual', 'other',
];

interface FormValues {
  projectName: string;
  documentTitle: string;
  documentCategory: string;
  documentType: string;
  version: string;
  status: string;
  sourcePlatform: string;
  author: string;
  approvedBy: string;
  tags: string;
  documentContent: string;
  // Advanced metadata
  projectId: string;
  documentCode: string;
  moduleCode: string;
  moduleName: string;
  subModuleCode: string;
  subModuleName: string;
  chapterCode: string;
  chapterName: string;
  fileType: string;
  relTargetCode: string;
  relTargetVersion: string;
  relType: string;
  relReason: string;
}

interface SubmitResult {
  status: 'success' | 'error' | 'conflict';
  message: string;
  documentId?: string;
  statusDisplay?: string;
  storagePath?: string;
  indexUpdated?: boolean;
  versionRegisterUpdated?: boolean;
  auditLogged?: boolean;
}

interface FormErrors {
  [key: string]: string;
}

const DEFAULT: FormValues = {
  projectName: 'MOSS Lean Revenue MVP',
  documentTitle: '',
  documentCategory: 'Specification',
  documentType: 'specification',
  version: 'v1.0',
  status: 'approved',
  sourcePlatform: 'manual',
  author: '',
  approvedBy: '',
  tags: '',
  documentContent: '',
  // Advanced metadata
  projectId: 'physical-risk-moss',
  documentCode: '',
  moduleCode: 'MOSS-CAT',
  moduleName: 'MOSS Catalogue',
  subModuleCode: '901',
  subModuleName: 'Revenue Generation MVP',
  chapterCode: 'revenue-generation-mvp',
  chapterName: 'Revenue Generation MVP',
  fileType: 'md',
  relTargetCode: '',
  relTargetVersion: '',
  relType: '',
  relReason: '',
};

interface Props {
  onSubmitSuccess: () => void;
}

function generateDocumentCode(documentType: string, sequence: number = 1): string {
  const prefix = DOCUMENT_TYPE_PREFIXES[documentType] || 'DOC';
  return `MOSS-${prefix}-${String(sequence).padStart(3, '0')}`;
}

function validate(f: FormValues): FormErrors {
  const err: FormErrors = {};
  if (!f.documentTitle.trim()) err.documentTitle = 'Title is required.';
  if (!f.author.trim()) err.author = 'Author is required.';
  if (!f.moduleCode.trim()) err.moduleCode = 'Module code is required.';
  if (!f.moduleName.trim()) err.moduleName = 'Module name is required.';
  if (!f.subModuleCode.trim()) err.subModuleCode = 'Sub-module code is required.';
  if (!f.subModuleName.trim()) err.subModuleName = 'Sub-module name is required.';
  if (!f.chapterCode.trim()) err.chapterCode = 'Chapter code is required.';
  if (!f.chapterName.trim()) err.chapterName = 'Chapter name is required.';
  if (!f.version.trim()) err.version = 'Version is required (e.g. v1.0).';
  if (!/^\d+\.\d+$/.test(f.version.replace('v', '')))
    err.version = 'Version must be vMAJOR.MINOR (e.g. v1.0).';
  if (f.status === 'approved' && !f.documentContent.trim())
    err.documentContent = 'Document content is required for approved documents.';
  if (f.status === 'approved' && !f.approvedBy.trim())
    err.approvedBy = 'Approved by is required when status is approved.';
  return err;
}

export default function SubmitDocumentTab({ onSubmitSuccess }: Props) {
  const [form, setForm] = useState<FormValues>(DEFAULT);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(true);

  useEffect(() => {
    if (!form.documentCode.trim()) {
      setForm((f) => ({ ...f, documentCode: generateDocumentCode(f.documentType) }));
    }
  }, [form.documentType]);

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
      projectName: form.projectName,
      clientName: 'Physical Risk Consultancy',
      moduleCode: form.moduleCode,
      moduleName: form.moduleName,
      subModuleCode: form.subModuleCode,
      subModuleName: form.subModuleName,
      chapterCode: form.chapterCode,
      chapterName: form.chapterName,
      documentType: form.documentType,
      version: form.version.trim(),
      status: form.status as 'draft' | 'review' | 'approved' | 'archived',
      sourcePlatform: form.sourcePlatform as 'chatgpt' | 'claude' | 'gemini' | 'manual' | 'other',
      fileType: form.fileType,
      createdBy: form.author.trim(),
      approvedBy: form.approvedBy.trim() || undefined,
      dateCreated: new Date().toISOString().slice(0, 10),
      dateApproved: form.status === 'approved' ? new Date().toISOString().slice(0, 10) : undefined,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      summary: `${form.documentCategory}: ${form.documentTitle}`,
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
        message: 'Document submitted successfully.',
        documentId: data?.document?.documentId ?? data?.document?.id,
        statusDisplay: data?.document?.status,
        storagePath: data?.storedFiles?.documentPath,
        indexUpdated: data?.indexUpdated,
        versionRegisterUpdated: data?.versionRegisterUpdated,
        auditLogged: data?.auditLogged,
      });
      onSubmitSuccess();
    } catch (err: unknown) {
      const e = err as { status?: number; body?: { message?: string; error?: string } };
      if (e?.status === 409) {
        setResult({
          status: 'conflict',
          message: 'This approved document version already exists. Duplicate protection is working.',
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
    <div>
      <div className={styles.infoCallout}>
        Use this form to send approved or draft documents into the Repository Gateway. Approved documents are validated, routed, stored, indexed, versioned, and audited.
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {/* ── Primary Fields ── */}
        <div className={styles.card}>
          <div className={styles.sectionHeading}>Document Details</div>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Project</label>
              <input className={styles.formInput} value={form.projectName} onChange={set('projectName')} />
            </div>
            <div className={styles.formGroup}>
              <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Document Title</label>
              <input className={styles.formInput} value={form.documentTitle} onChange={set('documentTitle')}
                placeholder="e.g. Physical Risk Methodology v3" />
              {errors.documentTitle && <span className={styles.formError}>{errors.documentTitle}</span>}
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Document Category</label>
              <select className={styles.formSelect} value={form.documentCategory} onChange={set('documentCategory')}>
                {DOCUMENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Document Type</label>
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
            </div>
            <div className={styles.formGroup}>
              <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Source</label>
              <select className={styles.formSelect} value={form.sourcePlatform} onChange={set('sourcePlatform')}>
                {SOURCES.map((s) => <option key={s} value={s}>{s.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</option>)}
              </select>
            </div>
            <div className={styles.formGroup}>
              <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Author</label>
              <input className={styles.formInput} value={form.author} onChange={set('author')}
                placeholder="e.g. Wayne Smith" />
              {errors.author && <span className={styles.formError}>{errors.author}</span>}
            </div>
            <div className={styles.formGroup}>
              <label className={`${styles.formLabel} ${isApproved ? styles.formLabelRequired : ''}`}>Approved By</label>
              <input className={styles.formInput} value={form.approvedBy} onChange={set('approvedBy')}
                placeholder="e.g. Wayne Smith" disabled={!isApproved} />
              {errors.approvedBy && <span className={styles.formError}>{errors.approvedBy}</span>}
            </div>
            <div className={`${styles.formGroup} ${styles.formGridFull}`}>
              <label className={styles.formLabel}>Tags</label>
              <input className={styles.formInput} value={form.tags} onChange={set('tags')}
                placeholder="Comma-separated: methodology, physical-risk, climate" />
            </div>
            <div className={`${styles.formGroup} ${styles.formGridFull}`}>
              <label className={`${styles.formLabel} ${isApproved ? styles.formLabelRequired : ''}`}>
                Document Content
              </label>
              <textarea className={styles.formTextarea} value={form.documentContent} onChange={set('documentContent')}
                rows={8} placeholder="# Document Title&#10;&#10;## Section 1&#10;&#10;Content here..." />
              {errors.documentContent && <span className={styles.formError}>{errors.documentContent}</span>}
            </div>
          </div>
        </div>

        {/* ── Advanced Metadata ── */}
        <div className={styles.card} style={{ marginTop: '1.25rem' }}>
          <button
            type="button"
            className={styles.expandBtn}
            onClick={() => setShowAdvanced((s) => !s)}
            style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem', marginBottom: showAdvanced ? '1rem' : 0 }}
          >
            {showAdvanced ? 'Hide Advanced Metadata ▲' : 'Show Advanced Metadata ▼'}
          </button>

          {showAdvanced && (
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Project ID</label>
                <input className={styles.formInput} value={form.projectId} onChange={set('projectId')} />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Document Code</label>
                <input className={styles.formInput} value={form.documentCode} onChange={set('documentCode')}
                  placeholder="Auto-generated from document type" style={{ textTransform: 'uppercase' }} />
              </div>
              <div className={styles.formGroup}>
                <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Module Code</label>
                <input className={styles.formInput} value={form.moduleCode} onChange={set('moduleCode')} />
                {errors.moduleCode && <span className={styles.formError}>{errors.moduleCode}</span>}
              </div>
              <div className={styles.formGroup}>
                <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Module Name</label>
                <input className={styles.formInput} value={form.moduleName} onChange={set('moduleName')} />
                {errors.moduleName && <span className={styles.formError}>{errors.moduleName}</span>}
              </div>
              <div className={styles.formGroup}>
                <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Sub-Module Code</label>
                <input className={styles.formInput} value={form.subModuleCode} onChange={set('subModuleCode')} />
                {errors.subModuleCode && <span className={styles.formError}>{errors.subModuleCode}</span>}
              </div>
              <div className={styles.formGroup}>
                <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Sub-Module Name</label>
                <input className={styles.formInput} value={form.subModuleName} onChange={set('subModuleName')} />
                {errors.subModuleName && <span className={styles.formError}>{errors.subModuleName}</span>}
              </div>
              <div className={styles.formGroup}>
                <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Chapter Code</label>
                <input className={styles.formInput} value={form.chapterCode} onChange={set('chapterCode')} />
                {errors.chapterCode && <span className={styles.formError}>{errors.chapterCode}</span>}
              </div>
              <div className={styles.formGroup}>
                <label className={`${styles.formLabel} ${styles.formLabelRequired}`}>Chapter Name</label>
                <input className={styles.formInput} value={form.chapterName} onChange={set('chapterName')} />
                {errors.chapterName && <span className={styles.formError}>{errors.chapterName}</span>}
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
                <label className={styles.formLabel}>Target Document Code (Relationship)</label>
                <input className={styles.formInput} value={form.relTargetCode} onChange={set('relTargetCode')} />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Target Version</label>
                <input className={styles.formInput} value={form.relTargetVersion} onChange={set('relTargetVersion')} />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Relationship Type</label>
                <select className={styles.formSelect} value={form.relType} onChange={set('relType')}>
                  <option value="">— none —</option>
                  <option value="references">references</option>
                  <option value="depends_on">depends_on</option>
                  <option value="supersedes">supersedes</option>
                  <option value="related_to">related_to</option>
                  <option value="implements">implements</option>
                  <option value="governs">governs</option>
                  <option value="supports">supports</option>
                  <option value="derives_from">derives_from</option>
                </select>
              </div>
              <div className={`${styles.formGroup} ${styles.formGridFull}`}>
                <label className={styles.formLabel}>Relationship Reason</label>
                <input className={styles.formInput} value={form.relReason} onChange={set('relReason')} />
              </div>
            </div>
          )}
        </div>

        {/* ── Actions ── */}
        <div className={styles.formActions} style={{ marginTop: '1.5rem' }}>
          <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={submitting}>
            {submitting ? 'Submitting…' : 'Submit to Repository Gateway'}
          </button>
          <button type="button" className={styles.btn} onClick={reset} disabled={submitting}>
            Reset Form
          </button>
        </div>

        {/* ── Result ── */}
        {result && (
          <div className={`${styles.resultBox} ${
            result.status === 'success' ? styles.resultSuccess :
            result.status === 'conflict' ? styles.resultConflict :
            styles.resultError
          }`} style={{ marginTop: '1.5rem' }}>
            <div className={styles.resultTitle}>
              {result.status === 'success' ? '✓ Submission Successful' :
               result.status === 'conflict' ? '⚠ Duplicate Version Protected' :
               '✗ Submission Failed'}
            </div>
            <div style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}>{result.message}</div>
            {result.status === 'success' && (
              <>
                {result.documentId && (
                  <div className={styles.mono} style={{ fontSize: '0.78rem', marginBottom: '0.3rem' }}>
                    Document ID: {result.documentId}
                  </div>
                )}
                {result.statusDisplay && (
                  <div style={{ fontSize: '0.82rem', marginBottom: '0.3rem' }}>
                    Status: <span className={`${styles.badge} ${styles.badgeGreen}`}>{result.statusDisplay}</span>
                  </div>
                )}
                {result.storagePath && (
                  <div className={styles.mono} style={{ fontSize: '0.75rem', color: '#374151', wordBreak: 'break-all', marginBottom: '0.5rem' }}>
                    Storage Path: {result.storagePath}
                  </div>
                )}
                <div style={{ marginTop: '0.6rem', display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                  {result.indexUpdated && <span className={`${styles.badge} ${styles.badgeGreen}`}>Master Index ✓</span>}
                  {result.versionRegisterUpdated && <span className={`${styles.badge} ${styles.badgeGreen}`}>Version Register ✓</span>}
                  {result.auditLogged && <span className={`${styles.badge} ${styles.badgeBlue}`}>Audit Log ✓</span>}
                </div>
              </>
            )}
          </div>
        )}
      </form>
    </div>
  );
}
