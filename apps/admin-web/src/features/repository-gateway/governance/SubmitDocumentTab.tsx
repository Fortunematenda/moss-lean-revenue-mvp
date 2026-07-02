'use client';

import { useState, useEffect } from 'react';
import { createRepositoryDocument } from '@/lib/api';
import type { CreateDocumentResponse } from '../types';
import type { ApiResponse } from '../types';
import StatusBadge from '@/components/ui/StatusBadge';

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

function generateDocumentCode(documentType: string): string {
  const prefix = DOCUMENT_TYPE_PREFIXES[documentType] || 'DOC';
  const timestamp = Date.now().toString(36).toUpperCase();
  return `MOSS-${prefix}-${timestamp}`;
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

  const resetForm = () => {
    setForm(DEFAULT);
    setErrors({});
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
      resetForm();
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
      <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
        Approved documents are validated, routed, stored, indexed, versioned, related, and audited by the Repository Gateway.
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {/* Primary Fields */}
        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Document Details</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">Project</label>
              <input className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.projectName} onChange={set('projectName')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Document Title <span className="text-red-500">*</span></label>
              <input className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.documentTitle} onChange={set('documentTitle')} placeholder="e.g. Physical Risk Methodology v3" />
              {errors.documentTitle && <span className="mt-1 text-xs text-red-600">{errors.documentTitle}</span>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Document Category</label>
              <select className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.documentCategory} onChange={set('documentCategory')}>
                {DOCUMENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Document Type</label>
              <select className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.documentType} onChange={set('documentType')}>
                {DOCUMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Version <span className="text-red-500">*</span></label>
              <input className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.version} onChange={set('version')} placeholder="e.g. v1.0" />
              {errors.version && <span className="mt-1 text-xs text-red-600">{errors.version}</span>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Status <span className="text-red-500">*</span></label>
              <select className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.status} onChange={set('status')}>
                <option value="draft">draft</option>
                <option value="review">review</option>
                <option value="approved">approved</option>
                <option value="archived">archived</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Source <span className="text-red-500">*</span></label>
              <select className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.sourcePlatform} onChange={set('sourcePlatform')}>
                {SOURCES.map((s) => <option key={s} value={s}>{s.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Author <span className="text-red-500">*</span></label>
              <input className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.author} onChange={set('author')} placeholder="e.g. Wayne Smith" />
              {errors.author && <span className="mt-1 text-xs text-red-600">{errors.author}</span>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Approved By {isApproved && <span className="text-red-500">*</span>}</label>
              <input className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100 disabled:text-gray-500" value={form.approvedBy} onChange={set('approvedBy')} placeholder="e.g. Wayne Smith" disabled={!isApproved} />
              {errors.approvedBy && <span className="mt-1 text-xs text-red-600">{errors.approvedBy}</span>}
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Tags</label>
              <input className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.tags} onChange={set('tags')} placeholder="Comma-separated: methodology, physical-risk, climate" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Document Content {isApproved && <span className="text-red-500">*</span>}</label>
              <textarea className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.documentContent} onChange={set('documentContent')} rows={8} placeholder="# Document Title&#10;&#10;## Section 1&#10;&#10;Content here..." />
              {errors.documentContent && <span className="mt-1 text-xs text-red-600">{errors.documentContent}</span>}
            </div>
          </div>
        </div>

        {/* Advanced Metadata */}
        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <button
            type="button"
            className="text-sm font-medium text-gray-600 hover:text-gray-900"
            onClick={() => setShowAdvanced((s) => !s)}
          >
            {showAdvanced ? 'Hide Advanced Metadata ▲' : 'Show Advanced Metadata ▼'}
          </button>

          {showAdvanced && (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">Project ID</label>
                <input className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.projectId} onChange={set('projectId')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Module Code <span className="text-red-500">*</span></label>
                <input className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.moduleCode} onChange={set('moduleCode')} />
                {errors.moduleCode && <span className="mt-1 text-xs text-red-600">{errors.moduleCode}</span>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Module Name <span className="text-red-500">*</span></label>
                <input className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.moduleName} onChange={set('moduleName')} />
                {errors.moduleName && <span className="mt-1 text-xs text-red-600">{errors.moduleName}</span>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Sub-Module Code <span className="text-red-500">*</span></label>
                <input className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.subModuleCode} onChange={set('subModuleCode')} />
                {errors.subModuleCode && <span className="mt-1 text-xs text-red-600">{errors.subModuleCode}</span>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Sub-Module Name <span className="text-red-500">*</span></label>
                <input className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.subModuleName} onChange={set('subModuleName')} />
                {errors.subModuleName && <span className="mt-1 text-xs text-red-600">{errors.subModuleName}</span>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Chapter Code <span className="text-red-500">*</span></label>
                <input className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.chapterCode} onChange={set('chapterCode')} />
                {errors.chapterCode && <span className="mt-1 text-xs text-red-600">{errors.chapterCode}</span>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Chapter Name <span className="text-red-500">*</span></label>
                <input className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.chapterName} onChange={set('chapterName')} />
                {errors.chapterName && <span className="mt-1 text-xs text-red-600">{errors.chapterName}</span>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">File Type</label>
                <select className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.fileType} onChange={set('fileType')}>
                  <option value="md">md</option>
                  <option value="json">json</option>
                  <option value="docx">docx</option>
                  <option value="pdf">pdf</option>
                  <option value="txt">txt</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Target Document Code (Relationship)</label>
                <input className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.relTargetCode} onChange={set('relTargetCode')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Target Version</label>
                <input className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.relTargetVersion} onChange={set('relTargetVersion')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Relationship Type</label>
                <select className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.relType} onChange={set('relType')}>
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
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Relationship Reason</label>
                <input className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" value={form.relReason} onChange={set('relReason')} />
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed" disabled={submitting}>
            {submitting ? 'Submitting…' : 'Submit to Repository Gateway'}
          </button>
          <button type="button" className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:bg-slate-50 disabled:bg-gray-100 disabled:cursor-not-allowed" onClick={reset} disabled={submitting}>
            Reset Form
          </button>
        </div>

        {/* Result */}
        {result && (
          <div className={`mt-6 rounded-xl border p-4 ${
            result.status === 'success' ? 'border-emerald-200 bg-emerald-50' :
            result.status === 'conflict' ? 'border-amber-200 bg-amber-50' :
            'border-red-200 bg-red-50'
          }`}>
            <div className={`font-semibold ${
              result.status === 'success' ? 'text-green-900' :
              result.status === 'conflict' ? 'text-amber-900' :
              'text-red-900'
            }`}>
              {result.status === 'success' ? '✓ Submission Successful' :
               result.status === 'conflict' ? '⚠ Duplicate Version Protected' :
               '✗ Submission Failed'}
            </div>
            <div className="mt-1 text-sm text-gray-700">{result.message}</div>
            {result.status === 'success' && (
              <>
                {result.documentId && (
                  <div className="mt-2 font-mono text-xs text-gray-600">
                    Document ID: {result.documentId}
                  </div>
                )}
                {result.statusDisplay && (
                  <div className="mt-1 text-sm text-gray-700">
                    Status: <StatusBadge status={result.statusDisplay} />
                  </div>
                )}
                {result.storagePath && (
                  <div className="mt-1 font-mono text-xs text-gray-600 break-all">
                    Storage Path: {result.storagePath}
                  </div>
                )}
                <div className="mt-2 flex flex-wrap gap-2">
                  {result.indexUpdated && <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">Master Index ✓</span>}
                  {result.versionRegisterUpdated && <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">Version Register ✓</span>}
                  {result.auditLogged && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">Audit Log ✓</span>}
                </div>
              </>
            )}
          </div>
        )}
      </form>
    </div>
  );
}
