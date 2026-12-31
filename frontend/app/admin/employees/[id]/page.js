'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  FileBarChart2,
  KeyRound,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Shield,
  User,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import { getEmployeeByIdApi } from '@/lib/api';
import EmployeeFormModal from '@/components/EmployeeFormModal';
import ConfirmStatusModal from '@/components/ConfirmStatusModal';

function formatDate(isoDate) {
  if (!isoDate) return '—';
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}

export default function EmployeeProfilePage() {
  const params = useParams();
  const employeeIdParam = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [statusModal, setStatusModal] = useState({
    open: false,
    action: 'deactivate',
  });

  const loadEmployee = useCallback(async () => {
    if (!employeeIdParam) return;
    setLoading(true);
    setError('');
    try {
      const data = await getEmployeeByIdApi(employeeIdParam);
      setEmployee(data.employee);
    } catch (err) {
      setError(err?.message || 'Unable to load employee profile.');
      setEmployee(null);
    } finally {
      setLoading(false);
    }
  }, [employeeIdParam]);

  useEffect(() => {
    loadEmployee();
  }, [loadEmployee]);

  const showFeedback = (message) => {
    if (!message) return;
    setFeedback(message);
    setTimeout(() => {
      setFeedback((current) => (current === message ? '' : current));
    }, 4500);
  };

  const handleUpdated = (updated, message) => {
    setEmployee(updated);
    showFeedback(message);
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-slate-500">
        <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
        <p className="mt-3 text-sm font-medium">Loading employee profile...</p>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/employees"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Employees
        </Link>

        <div className="bg-white/90 rounded-2xl border border-rose-200 p-8 text-center shadow-sm">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Could not load employee profile
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            {error || 'The requested employee record was not found.'}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <Link
              href="/admin/employees"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              Return to Directory
            </Link>
            <button
              type="button"
              onClick={loadEmployee}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const initials = employee.fullName
    ? employee.fullName
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'EM';

  return (
    <div className="space-y-6">
      {/* Breadcrumb Back Link */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/admin/employees"
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/80 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-white hover:text-blue-700 border border-slate-200/80 shadow-sm transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Employees
        </Link>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800 shadow-sm"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-teal-600 shrink-0" />
            <span className="font-medium">{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback('')}
            aria-label="Dismiss notification"
            className="p-1 text-teal-600 hover:text-teal-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Profile Header Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-blue-900 to-teal-800 p-6 sm:p-8 text-white shadow-md shadow-blue-950/15">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-12 h-52 w-52 rounded-full bg-amber-400/20 blur-3xl"
        />
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-400 via-teal-400 to-amber-400" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 text-white flex items-center justify-center text-xl font-bold tracking-wide shrink-0">
              {initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-0.5 text-xs font-mono font-semibold text-amber-300 border border-white/15">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  {employee.employeeId}
                </span>
                {employee.isActive ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-400/20 border border-teal-300/30 px-2.5 py-0.5 text-xs font-semibold text-teal-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-300" />
                    Active
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-400/20 border border-rose-300/30 px-2.5 py-0.5 text-xs font-semibold text-rose-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-300" />
                    Inactive
                  </span>
                )}
              </div>
              <h1 className="mt-2 text-2xl font-bold tracking-tight">
                {employee.fullName}
              </h1>
              <p className="mt-0.5 text-sm text-sky-100/90">
                {employee.designation || 'Employee'}
                {employee.department ? ` · ${employee.department}` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/admin/reports?employeeId=${employee._id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 border border-white/25 backdrop-blur-md px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/25 shadow-sm transition"
            >
              <FileBarChart2 className="h-4 w-4 text-amber-300" />
              Attendance Report
            </Link>

            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-sky-50 shadow-sm transition"
            >
              <Pencil className="h-4 w-4 text-blue-600" />
              Edit Profile
            </button>

            {employee.isActive ? (
              <button
                type="button"
                onClick={() =>
                  setStatusModal({ open: true, action: 'deactivate' })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600/90 border border-rose-400/40 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-600 shadow-sm transition"
              >
                <UserX className="h-4 w-4" />
                Deactivate
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setStatusModal({ open: true, action: 'reactivate' })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 border border-teal-400/40 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-500 shadow-sm transition"
              >
                <UserCheck className="h-4 w-4" />
                Reactivate
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] p-6">
          <h2 className="text-base font-bold text-slate-900 pb-4 border-b border-slate-100">
            Employee Information
          </h2>

          <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
            <div className="flex items-start gap-3">
              <span className="h-8 w-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                <User className="h-4 w-4" />
              </span>
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Employee ID
                </dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {employee.employeeId}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Mail className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <dt className="text-xs font-medium text-slate-500">
                  Work Email
                </dt>
                <dd className="mt-0.5 font-semibold text-slate-900 break-all">
                  {employee.email}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Phone className="h-4 w-4" />
              </span>
              <div>
                <dt className="text-xs font-medium text-slate-500">Phone</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {employee.phone || 'Not provided'}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Building2 className="h-4 w-4" />
              </span>
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Department
                </dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {employee.department || 'Not assigned'}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Briefcase className="h-4 w-4" />
              </span>
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Designation
                </dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {employee.designation || 'Not assigned'}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="h-8 w-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <Calendar className="h-4 w-4" />
              </span>
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Account Created
                </dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {formatDate(employee.createdAt)}
                </dd>
              </div>
            </div>
          </dl>
        </section>

        {/* Account Security & Status Card */}
        <section className="bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] p-6 space-y-5">
          <h2 className="text-base font-bold text-slate-900 pb-4 border-b border-slate-100">
            Account Status
          </h2>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <span className="h-8 w-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                <Shield className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs text-slate-500">Access Status</p>
                <p
                  className={`mt-0.5 font-semibold ${
                    employee.isActive ? 'text-teal-700' : 'text-rose-600'
                  }`}
                >
                  {employee.isActive
                    ? 'Active (Can sign in)'
                    : 'Inactive (Login blocked)'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <KeyRound className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs text-slate-500">Password Status</p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {employee.mustChangePassword
                    ? 'Temporary password (change required)'
                    : 'Personal password set'}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Edit Modal */}
      <EmployeeFormModal
        isOpen={editOpen}
        mode="edit"
        employee={employee}
        onClose={() => setEditOpen(false)}
        onSaved={handleUpdated}
      />

      {/* Deactivate / Reactivate Modal */}
      <ConfirmStatusModal
        isOpen={statusModal.open}
        employee={employee}
        action={statusModal.action}
        onClose={() => setStatusModal({ open: false, action: 'deactivate' })}
        onCompleted={handleUpdated}
      />
    </div>
  );
}
