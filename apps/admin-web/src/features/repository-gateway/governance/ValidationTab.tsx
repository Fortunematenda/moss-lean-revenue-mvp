'use client';

import { useEffect, useState } from 'react';
import { getRegistryValidation } from '@/lib/api';
import type { RegistryValidationResult } from '../governance-types';

export default function ValidationTab() {
  const [result, setResult] = useState<RegistryValidationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setResult(await getRegistryValidation());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <div className="text-gray-500">Validating registry…</div>;

  return (
    <div>
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
          ⚠ {error}
        </div>
      )}
      <div className="mb-6 flex justify-end">
        <button
          onClick={load}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          ↺ Re-validate
        </button>
      </div>

      {result && (
        <>
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-sm font-medium text-gray-500">Status</div>
              <div className="mt-1">
                <span className={`rounded-full px-3 py-1 text-sm font-medium ${
                  result.valid ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                }`}>
                  {result.valid ? '✓ Valid' : '✗ Invalid'}
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-sm font-medium text-gray-500">Projects Validated</div>
              <div className="mt-1 text-sm text-gray-900">{result.projectCount}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-sm font-medium text-gray-500">Errors</div>
              <div className={`mt-1 text-sm ${result.errors.length > 0 ? 'text-red-700' : 'text-emerald-700'}`}>
                {result.errors.length}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-sm font-medium text-gray-500">Warnings</div>
              <div className={`mt-1 text-sm ${result.warnings.length > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                {result.warnings.length}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-sm font-medium text-gray-500">Validated At</div>
              <div className="mt-1 text-xs text-gray-900">
                {new Date(result.validatedAt).toLocaleString()}
              </div>
            </div>
          </div>

          {result.errors.length > 0 && (
            <div className="mb-6 rounded-xl border border-red-200 bg-white p-6 shadow-sm">
              <h3 className="mb-4 text-lg font-semibold text-gray-900">Errors ({result.errors.length})</h3>
              <div className="space-y-2">
                {result.errors.map((e, i) => (
                  <div key={i} className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900">
                    <strong>[{e.code}]</strong> {e.message}
                    {e.projectId && <span className="ml-2 opacity-70">({e.projectId})</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.warnings.length > 0 && (
            <div className="mb-6 rounded-xl border border-amber-200 bg-white p-6 shadow-sm">
              <h3 className="mb-4 text-lg font-semibold text-gray-900">Warnings ({result.warnings.length})</h3>
              <div className="space-y-2">
                {result.warnings.map((w, i) => (
                  <div key={i} className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                    <strong>[{w.code}]</strong> {w.message}
                    {w.projectId && <span className="ml-2 opacity-70">({w.projectId})</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.valid && result.errors.length === 0 && result.warnings.length === 0 && (
            <div className="rounded-xl border border-emerald-200 bg-white p-6 shadow-sm">
              <div className="text-center py-6 text-emerald-700">
                <div className="mb-2 text-4xl">✓</div>
                <div className="text-lg font-bold">Registry is clean</div>
                <div className="mt-1 text-sm text-gray-600">
                  All 36 governance rules passed with no errors or warnings.
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
