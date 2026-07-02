'use client';

import { useState } from 'react';
import { createRepositoryDocument } from '@/lib/api';
import { DEMO_PAYLOADS } from '../demo-payloads';
import CustomDocumentForm from './CustomDocumentForm';
import StatusBadge from '@/components/ui/StatusBadge';

interface SubmitResult {
  label: string;
  status: 'success' | 'error' | 'conflict';
  documentId?: string;
  storagePath?: string;
  message: string;
  indexUpdated?: boolean;
  versionRegisterUpdated?: boolean;
  relationshipsUpdated?: boolean;
  auditLogged?: boolean;
}

interface Props {
  onSubmitSuccess: () => void;
}

export default function DemoSubmissionTab({ onSubmitSuccess }: Props) {
  const [results, setResults] = useState<Record<number, SubmitResult>>({});
  const [submitting, setSubmitting] = useState<Record<number, boolean>>({});

  const submit = async (index: number) => {
    const demo = DEMO_PAYLOADS[index];
    setSubmitting((s) => ({ ...s, [index]: true }));
    try {
      const res = await createRepositoryDocument(demo.payload as Parameters<typeof createRepositoryDocument>[0]);
      const data = res.data;
      setResults((r) => ({
        ...r,
        [index]: {
          label: demo.label,
          status: 'success',
          documentId: data?.document?.documentId ?? data?.document?.id,
          storagePath: data?.storedFiles?.documentPath,
          message: data?.message ?? 'Submitted successfully.',
          indexUpdated: data?.indexUpdated,
          versionRegisterUpdated: data?.versionRegisterUpdated,
          relationshipsUpdated: data?.relationshipsUpdated,
          auditLogged: data?.auditLogged,
        },
      }));
      onSubmitSuccess();
    } catch (err: unknown) {
      const e = err as { status?: number; body?: { message?: string; error?: string } };
      if (e?.status === 409) {
        setResults((r) => ({
          ...r,
          [index]: {
            label: demo.label,
            status: 'conflict',
            message:
              'This approved document version already exists in the repository. This proves the duplicate version protection is working correctly — approved versions are immutable.',
          },
        }));
      } else {
        setResults((r) => ({
          ...r,
          [index]: {
            label: demo.label,
            status: 'error',
            message: e?.body?.message ?? e?.body?.error ?? (err instanceof Error ? err.message : 'Submission failed'),
          },
        }));
      }
    } finally {
      setSubmitting((s) => ({ ...s, [index]: false }));
    }
  };

  return (
    <div>
      <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-900">
        <strong>⚠ Developer Demo — Internal Testing Only</strong>
        <div className="mt-1 text-sm">
          This tab is for smoke testing and development use only. For production document submission,
          use the <strong>Submit Document</strong> tab instead.
        </div>
      </div>

      <div className="mb-6 rounded-lg border border-gray-200 bg-white p-6">
        <h3 className="mb-4 text-lg font-semibold text-gray-900">How to use this tab</h3>
        <p className="text-sm text-gray-700 leading-relaxed">
          Submit demo documents to the Repository Gateway without using PowerShell. Each button submits a
          pre-built payload to <code className="rounded bg-gray-100 px-1 py-0.5 font-mono text-xs">POST /documents</code>. After submission,
          the Master Index, Version Register, Relationships and Audit Log tabs will update automatically.
        </p>
        <p className="mt-2 text-xs text-gray-600">
          Tip: Submit <strong>Decision Record v1</strong> before <strong>Specification v2 with Relationship</strong>
          so the target document exists in the Master Index for relationship enrichment.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DEMO_PAYLOADS.map((demo, i) => {
          const result = results[i];
          const busy = submitting[i] ?? false;
          return (
            <div key={i} className="rounded-lg border border-gray-200 bg-white p-4">
              <div className="font-medium text-gray-900">{demo.label}</div>
              <div className="mt-1 text-sm text-gray-600">{demo.description}</div>
              <div className="mt-2 flex flex-wrap gap-1">
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-800">
                  {demo.payload.documentCode}
                </span>
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                  {demo.payload.version}
                </span>
                <StatusBadge status={demo.payload.status} />
              </div>
              <button
                className="mt-3 w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                disabled={busy}
                onClick={() => submit(i)}
              >
                {busy ? 'Submitting…' : `Submit ${demo.label}`}
              </button>

              {result && (
                <div className={`mt-3 rounded-lg border p-3 ${
                  result.status === 'success' ? 'border-green-200 bg-green-50' :
                  result.status === 'conflict' ? 'border-amber-200 bg-amber-50' :
                  'border-red-200 bg-red-50'
                }`}>
                  <div className={`font-semibold ${
                    result.status === 'success' ? 'text-green-900' :
                    result.status === 'conflict' ? 'text-amber-900' :
                    'text-red-900'
                  }`}>
                    {result.status === 'success' ? '✓ Submitted' :
                     result.status === 'conflict' ? '⚠ Duplicate Protected' :
                     '✗ Error'}
                  </div>
                  <div className="mt-1 text-xs text-gray-700">{result.message}</div>
                  {result.documentId && (
                    <div className="mt-2 font-mono text-xs text-gray-600">
                      ID: {result.documentId}
                    </div>
                  )}
                  {result.storagePath && (
                    <div className="mt-1 font-mono text-xs text-gray-600 break-all">
                      {result.storagePath}
                    </div>
                  )}
                  {result.status === 'success' && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {result.indexUpdated && <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">Index ✓</span>}
                      {result.versionRegisterUpdated && <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">Versions ✓</span>}
                      {result.relationshipsUpdated && <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-800">Relations ✓</span>}
                      {result.auditLogged && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">Audited ✓</span>}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Custom Document Form */}
      <hr className="my-8 border-gray-300" />
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="mb-5">
          <h3 className="mb-2 text-lg font-semibold text-gray-900">Submit Custom Document</h3>
          <p className="text-sm text-gray-600">
            Submit any document through the Repository Gateway. Fill in the fields below,
            choose a status and document type, and submit. The gateway validates, routes,
            stores (if approved), and updates all governance records automatically.
          </p>
        </div>
        <CustomDocumentForm onSubmitSuccess={onSubmitSuccess} />
      </div>
    </div>
  );
}
