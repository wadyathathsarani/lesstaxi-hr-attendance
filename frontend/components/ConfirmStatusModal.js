'use client';

import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Loader2,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import { deactivateEmployeeApi, reactivateEmployeeApi } from '@/lib/api';

export default function ConfirmStatusModal({
  isOpen,
  employee,
  action = 'deactivate',
  onClose,
  onCompleted,
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !employee) return null;

  const isDeactivate = action === 'deactivate';

  const handleConfirm = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = isDeactivate
        ? await deactivateEmployeeApi(employee._id)
        : await reactivateEmployeeApi(employee._id);

      if (onCompleted) {
        onCompleted(
          res.employee,
          isDeactivate
            ? `${employee.fullName}'s account has been deactivated.`
            : `${employee.fullName}'s account has been reactivated.`
        );
      }
      onClose();
    } catch (err) {
      setError(err?.message || 'Unable to update account status.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="status-modal-title"
    >
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div
          className={`h-1.5 w-full ${
            isDeactivate
              ? 'bg-gradient-to-r from-rose-500 to-amber-500'
              : 'bg-gradient-to-r from-teal-500 to-blue-600'
          }`}
        />

        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${
                  isDeactivate
                    ? 'bg-rose-50 text-rose-600'
                    : 'bg-teal-50 text-teal-600'
                }`}
              >
                {isDeactivate ? (
                  <AlertTriangle className="h-5 w-5" />
                ) : (
                  <UserCheck className="h-5 w-5" />
                )}
              </div>
              <div>
                <h2
                  id="status-modal-title"
                  className="text-base font-bold text-slate-900"
                >
                  {isDeactivate
                    ? 'Deactivate Employee Account'
                    : 'Reactivate Employee Account'}
                </h2>
                <p className="text-xs text-slate-500">
                  {employee.employeeId} · {employee.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              aria-label="Close modal"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-4 text-sm text-slate-600 leading-relaxed">
            {isDeactivate ? (
              <>
                Are you sure you want to deactivate{' '}
                <strong className="text-slate-900">{employee.fullName}</strong>?
                They will immediately be blocked from logging in and any active
                session will be rejected.
              </>
            ) : (
              <>
                Are you sure you want to reactivate{' '}
                <strong className="text-slate-900">{employee.fullName}</strong>?
                They will regain access to sign in to their employee account.
              </>
            )}
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
            >
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={submitting}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-sm disabled:opacity-60 transition ${
                isDeactivate
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-teal-600 hover:bg-teal-700'
              }`}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {isDeactivate ? 'Deactivating...' : 'Reactivating...'}
                </>
              ) : isDeactivate ? (
                <>
                  <UserX className="h-4 w-4" />
                  Deactivate
                </>
              ) : (
                <>
                  <UserCheck className="h-4 w-4" />
                  Reactivate
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
