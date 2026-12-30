'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
} from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { getDefaultRouteForUser, useAuth } from '@/context/AuthContext';

function ChangePasswordForm() {
  const router = useRouter();
  const { user, changePassword, logout } = useAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const passwordChecks = useMemo(
    () => [
      { label: 'At least 8 characters', passed: newPassword.length >= 8 },
      { label: 'One uppercase letter (A-Z)', passed: /[A-Z]/.test(newPassword) },
      { label: 'One lowercase letter (a-z)', passed: /[a-z]/.test(newPassword) },
      { label: 'One number (0-9)', passed: /[0-9]/.test(newPassword) },
      {
        label: 'One special character (!@#$...)',
        passed: /[^A-Za-z0-9]/.test(newPassword),
      },
      {
        label: 'Matches confirmation password',
        passed:
          confirmPassword.length > 0 && newPassword === confirmPassword,
      },
    ],
    [newPassword, confirmPassword]
  );

  const allRequirementsMet = passwordChecks.every((item) => item.passed);
  const dashboardHref =
    user?.role === 'admin' ? '/admin/dashboard' : '/employee/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!currentPassword) {
      setError('Please enter your current password.');
      return;
    }

    if (!allRequirementsMet) {
      setError(
        'Please make sure your new password meets all security requirements and matches the confirmation.'
      );
      return;
    }

    if (newPassword === currentPassword) {
      setError('New password must be different from your current password.');
      return;
    }

    setSubmitting(true);
    try {
      const updatedUser = await changePassword(currentPassword, newPassword);
      setSuccess('Password updated successfully! Redirecting to your dashboard...');
      router.replace(getDefaultRouteForUser(updatedUser));
    } catch (err) {
      setError(err?.message || 'Failed to update password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-center bg-auth-mesh overflow-hidden px-4 py-12 sm:px-6 lg:px-8">
      {/* Subtle ambient circles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-sky-300/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-amber-300/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-teal-300/25 blur-3xl"
      />

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-lg">
        {/* Top Action Row */}
        <div className="mb-4 flex items-center justify-between">
          {!user?.mustChangePassword ? (
            <Link
              href={dashboardHref}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/75 backdrop-blur px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-white hover:text-blue-600 shadow-sm border border-white transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          ) : (
            <span className="rounded-lg bg-white/75 backdrop-blur px-3 py-1.5 text-xs font-medium text-slate-600 border border-white">
              Signed in as <strong className="text-slate-800">{user?.email}</strong>
            </span>
          )}

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/75 backdrop-blur px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-white hover:text-rose-600 shadow-sm border border-white transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>

        {/* Main Card */}
        <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-white shadow-[0_14px_40px_rgba(15,23,42,0.08)] overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-teal-500 to-amber-400" />

          <div className="py-8 px-6 sm:px-8">
            <div className="flex items-center gap-3.5">
              <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-600/20">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  Change Password
                </h1>
                <p className="text-sm text-slate-600">
                  Update your account password to keep your profile secure
                </p>
              </div>
            </div>

            {user?.mustChangePassword && (
              <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Password change required</p>
                  <p className="mt-0.5 text-xs text-amber-800">
                    For your security, you must set a new personal password before
                    accessing your dashboard.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mt-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700"
              >
                <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div
                role="status"
                className="mt-6 flex items-start gap-3 rounded-xl border border-teal-200 bg-teal-50 p-3.5 text-sm text-teal-800"
              >
                <CheckCircle2 className="h-5 w-5 text-teal-600 shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
              {/* Current Password */}
              <div>
                <label
                  htmlFor="currentPassword"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Current Password
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                    <Lock className="h-4 w-4 text-blue-500/80" />
                  </div>
                  <input
                    id="currentPassword"
                    name="currentPassword"
                    type={showCurrent ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    disabled={submitting}
                    placeholder="Enter your current password"
                    className="block w-full rounded-xl border border-slate-200 bg-white/80 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((prev) => !prev)}
                    aria-label={
                      showCurrent ? 'Hide current password' : 'Show current password'
                    }
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-blue-600 transition-colors"
                  >
                    {showCurrent ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label
                  htmlFor="newPassword"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  New Password
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                    <Lock className="h-4 w-4 text-blue-500/80" />
                  </div>
                  <input
                    id="newPassword"
                    name="newPassword"
                    type={showNew ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={submitting}
                    placeholder="Create a strong new password"
                    className="block w-full rounded-xl border border-slate-200 bg-white/80 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((prev) => !prev)}
                    aria-label={showNew ? 'Hide new password' : 'Show new password'}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-blue-600 transition-colors"
                  >
                    {showNew ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Confirm New Password
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                    <Lock className="h-4 w-4 text-blue-500/80" />
                  </div>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={submitting}
                    placeholder="Re-enter your new password"
                    className="block w-full rounded-xl border border-slate-200 bg-white/80 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={
                      showConfirm
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-blue-600 transition-colors"
                  >
                    {showConfirm ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Password Checklist */}
              <div className="rounded-xl bg-sky-50/60 border border-sky-100 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-2.5">
                  Password Requirements
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {passwordChecks.map((check) => (
                    <li
                      key={check.label}
                      className={`flex items-center gap-2 text-xs ${
                        check.passed ? 'text-teal-700 font-medium' : 'text-slate-500'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                          check.passed
                            ? 'bg-teal-500 text-white'
                            : 'bg-slate-200 text-slate-400'
                        }`}
                      >
                        <Check className="h-2.5 w-2.5" />
                      </span>
                      <span>{check.label}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-sky-600 to-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:from-blue-700 hover:via-sky-700 hover:to-teal-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Updating password...
                  </>
                ) : (
                  'Update Password'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ChangePasswordPage() {
  return (
    <ProtectedRoute allowMustChangePassword={true}>
      <ChangePasswordForm />
    </ProtectedRoute>
  );
}
