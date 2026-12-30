'use client';

import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  UserPlus,
  UserPen,
  X,
} from 'lucide-react';
import { createEmployeeApi, updateEmployeeApi } from '@/lib/api';

const EMPTY_FORM = {
  employeeId: '',
  fullName: '',
  email: '',
  phone: '',
  department: '',
  designation: '',
  temporaryPassword: '',
};

export default function EmployeeFormModal({
  isOpen,
  mode = 'create',
  employee = null,
  onClose,
  onSaved,
}) {
  const isEdit = mode === 'edit';

  const [form, setForm] = useState(EMPTY_FORM);
  const [showTempPassword, setShowTempPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdResult, setCreatedResult] = useState(null);
  const [copiedField, setCopiedField] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    setError('');
    setSubmitting(false);
    setCreatedResult(null);
    setCopiedField('');
    setShowTempPassword(false);

    if (isEdit && employee) {
      setForm({
        employeeId: employee.employeeId || '',
        fullName: employee.fullName || '',
        email: employee.email || '',
        phone: employee.phone || '',
        department: employee.department || '',
        designation: employee.designation || '',
        temporaryPassword: '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [isOpen, isEdit, employee]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCopy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(label);
      setTimeout(() => setCopiedField(''), 2200);
    } catch {
      setError('Could not copy automatically. Please highlight and copy manually.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const fullName = form.fullName.trim();
    const email = form.email.trim();
    const employeeId = form.employeeId.trim();

    if (!isEdit && employeeId.length < 2) {
      setError('Employee ID is required (at least 2 characters, e.g., EMP001).');
      return;
    }

    if (fullName.length < 2) {
      setError('Full name is required (at least 2 characters).');
      return;
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (
      !isEdit &&
      form.temporaryPassword &&
      form.temporaryPassword.length < 8
    ) {
      setError(
        'Temporary password must be at least 8 characters, or leave it blank to auto-generate.'
      );
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit && employee) {
        const res = await updateEmployeeApi(employee._id, {
          fullName,
          email,
          phone: form.phone.trim(),
          department: form.department.trim(),
          designation: form.designation.trim(),
        });
        if (onSaved) onSaved(res.employee, 'Employee details updated successfully.');
        onClose();
      } else {
        const payload = {
          employeeId,
          fullName,
          email,
          phone: form.phone.trim(),
          department: form.department.trim(),
          designation: form.designation.trim(),
          ...(form.temporaryPassword
            ? { temporaryPassword: form.temporaryPassword }
            : {}),
        };
        const res = await createEmployeeApi(payload);
        setCreatedResult({
          employee: res.employee,
          temporaryPassword: res.temporaryPassword,
        });
        if (onSaved) onSaved(res.employee, 'New employee created successfully.');
      }
    } catch (err) {
      setError(err?.message || 'Failed to save employee. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="employee-modal-title"
    >
      <div className="relative w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden my-8">
        <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-teal-500 to-amber-400" />

        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 text-white flex items-center justify-center shadow-sm">
              {createdResult ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : isEdit ? (
                <UserPen className="h-5 w-5" />
              ) : (
                <UserPlus className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2
                id="employee-modal-title"
                className="text-lg font-bold text-slate-900"
              >
                {createdResult
                  ? 'Employee Created'
                  : isEdit
                    ? 'Edit Employee'
                    : 'Add New Employee'}
              </h2>
              <p className="text-xs text-slate-500">
                {createdResult
                  ? 'Share the temporary credentials securely with the employee'
                  : isEdit
                    ? `Updating profile for ${employee?.employeeId}`
                    : 'Create an employee account with a temporary password'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        {createdResult ? (
          <div className="p-6 space-y-5">
            <div className="flex items-start gap-3 rounded-xl border border-teal-200 bg-teal-50/80 p-4 text-sm text-teal-900">
              <CheckCircle2 className="h-5 w-5 text-teal-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">
                  {createdResult.employee.fullName} ({createdResult.employee.employeeId}) has been added.
                </p>
                <p className="mt-1 text-xs text-teal-800">
                  The employee will be required to change this temporary password
                  immediately on first login.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-800">
                  <KeyRound className="h-3.5 w-3.5" />
                  Temporary Password (Shown Once)
                </span>
                <span className="text-[11px] font-medium text-amber-700">
                  Copy before closing
                </span>
              </div>

              <div className="flex items-center gap-2">
                <code className="flex-1 rounded-xl bg-white border border-amber-200 px-3.5 py-2.5 text-base font-mono font-bold tracking-wider text-slate-900 select-all">
                  {createdResult.temporaryPassword}
                </code>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(createdResult.temporaryPassword, 'password')
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors shrink-0"
                >
                  {copiedField === 'password' ? (
                    <>
                      <Check className="h-4 w-4 text-teal-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy
                    </>
                  )}
                </button>
              </div>

              <div className="pt-2 border-t border-amber-200/70 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
                <span>
                  Login Email:{' '}
                  <strong className="text-slate-900">
                    {createdResult.employee.email}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      `LessTaxi HR Login Details\nEmployee ID: ${createdResult.employee.employeeId}\nEmail: ${createdResult.employee.email}\nTemporary Password: ${createdResult.temporaryPassword}`,
                      'all'
                    )
                  }
                  className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:text-blue-800"
                >
                  {copiedField === 'all' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-teal-600" />
                      Copied all details
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy full credentials
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 via-sky-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-blue-700 hover:via-sky-700 hover:to-teal-700 transition"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700"
              >
                <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Employee ID */}
              <div>
                <label
                  htmlFor="employeeId"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Employee ID {!isEdit && <span className="text-rose-500">*</span>}
                </label>
                <input
                  id="employeeId"
                  name="employeeId"
                  type="text"
                  required={!isEdit}
                  disabled={isEdit || submitting}
                  value={form.employeeId}
                  onChange={handleChange}
                  placeholder="EMP001"
                  className="block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100 disabled:text-slate-500 uppercase transition"
                />
              </div>

              {/* Full Name */}
              <div>
                <label
                  htmlFor="fullName"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  required
                  disabled={submitting}
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Nimal Perera"
                  className="block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100 transition"
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Work Email <span className="text-rose-500">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  disabled={submitting}
                  value={form.email}
                  onChange={handleChange}
                  placeholder="nimal@lesstaxi.com"
                  className="block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100 transition"
                />
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="phone"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Phone
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  disabled={submitting}
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+94 77 123 4567"
                  className="block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100 transition"
                />
              </div>

              {/* Department */}
              <div>
                <label
                  htmlFor="department"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Department
                </label>
                <input
                  id="department"
                  name="department"
                  type="text"
                  disabled={submitting}
                  value={form.department}
                  onChange={handleChange}
                  placeholder="Operations"
                  className="block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100 transition"
                />
              </div>

              {/* Designation */}
              <div>
                <label
                  htmlFor="designation"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Designation
                </label>
                <input
                  id="designation"
                  name="designation"
                  type="text"
                  disabled={submitting}
                  value={form.designation}
                  onChange={handleChange}
                  placeholder="Fleet Coordinator"
                  className="block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100 transition"
                />
              </div>
            </div>

            {/* Optional Temporary Password (Create only) */}
            {!isEdit && (
              <div className="pt-1">
                <label
                  htmlFor="temporaryPassword"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Temporary Password{' '}
                  <span className="font-normal normal-case text-slate-400">
                    (Optional)
                  </span>
                </label>
                <div className="relative">
                  <input
                    id="temporaryPassword"
                    name="temporaryPassword"
                    type={showTempPassword ? 'text' : 'password'}
                    disabled={submitting}
                    value={form.temporaryPassword}
                    onChange={handleChange}
                    placeholder="Leave blank to auto-generate a secure password"
                    className="block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowTempPassword((prev) => !prev)}
                    aria-label={
                      showTempPassword
                        ? 'Hide temporary password'
                        : 'Show temporary password'
                    }
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-blue-600"
                  >
                    {showTempPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <p className="mt-1.5 text-xs text-slate-500">
                  Leave empty to auto-generate a strong 12-character temporary
                  password. The employee must change it on first login.
                </p>
              </div>
            )}

            {/* Footer Actions */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-sky-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:from-blue-700 hover:via-sky-700 hover:to-teal-700 disabled:opacity-60 transition"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {isEdit ? 'Saving...' : 'Creating...'}
                  </>
                ) : isEdit ? (
                  'Save Changes'
                ) : (
                  'Create Employee'
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
