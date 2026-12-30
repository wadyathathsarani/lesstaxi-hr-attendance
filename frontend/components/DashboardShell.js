'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  BadgeCheck,
  Briefcase,
  Building2,
  KeyRound,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function DashboardShell({
  title,
  subtitle,
  roleLabel,
  placeholderTitle,
  placeholderDescription,
  upcomingItems = [],
}) {
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
  };

  const moduleAccentStyles = [
    'border-l-blue-500 bg-blue-50/40 hover:bg-blue-50/70',
    'border-l-teal-500 bg-teal-50/40 hover:bg-teal-50/70',
    'border-l-amber-500 bg-amber-50/40 hover:bg-amber-50/70',
    'border-l-indigo-500 bg-indigo-50/40 hover:bg-indigo-50/70',
  ];

  return (
    <div className="min-h-screen bg-dashboard-canvas flex flex-col">
      {/* Top Navigation Bar */}
      <header className="bg-white/85 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 via-sky-600 to-teal-500 text-white flex items-center justify-center font-bold text-xs tracking-tight shadow-sm shadow-blue-600/20">
              LT
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 leading-tight">
                LessTaxi HR
              </p>
              <p className="text-xs text-slate-500 leading-tight">
                Attendance Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-sky-200/80">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
              {roleLabel}
            </span>

            <Link
              href="/change-password"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-sky-50/60 hover:border-sky-200 hover:text-blue-700 transition-colors"
            >
              <KeyRound className="h-4 w-4 text-blue-500" />
              <span className="hidden sm:inline">Change Password</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 px-3.5 py-2 text-xs sm:text-sm font-medium text-white hover:from-blue-700 hover:to-teal-700 disabled:opacity-60 shadow-sm transition-all"
            >
              <LogOut className="h-4 w-4 text-amber-400" />
              <span>{loggingOut ? 'Signing out...' : 'Logout'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Vibrant Executive Welcome Banner */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-blue-900 to-teal-800 p-6 sm:p-8 text-white shadow-md shadow-blue-950/15">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-12 h-56 w-56 rounded-full bg-amber-400/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-sky-400/20 blur-3xl"
          />
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-400 via-teal-400 to-amber-400" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div>
              <p className="text-amber-300 text-xs font-semibold uppercase tracking-wider">
                Welcome back, {user?.fullName}
              </p>
              <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                {title}
              </h1>
              <p className="mt-2 text-sm text-sky-100/90 max-w-2xl leading-relaxed">
                {subtitle}
              </p>
            </div>
            <div className="inline-flex items-center gap-3 self-start sm:self-center rounded-xl bg-white/10 backdrop-blur-md px-4 py-3 border border-white/20">
              <BadgeCheck className="h-5 w-5 text-amber-300 shrink-0" />
              <div className="text-left">
                <p className="text-[11px] uppercase tracking-wider text-sky-200">
                  Employee ID
                </p>
                <p className="text-sm font-semibold text-white tracking-wide">
                  {user?.employeeId}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Grid: User Profile & Task 1 Placeholder */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Account Details Card */}
          <section className="bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] p-6">
            <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
              <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 text-white flex items-center justify-center font-semibold text-sm tracking-wide shadow-sm">
                {user?.fullName
                  ? user.fullName
                      .split(' ')
                      .map((part) => part[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()
                  : 'U'}
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-slate-900 truncate">
                  {user?.fullName}
                </h2>
                <p className="text-xs font-medium text-blue-600 capitalize">
                  {user?.role} Account
                </p>
              </div>
            </div>

            <dl className="mt-4 space-y-3.5 text-sm">
              <div className="flex items-start gap-3">
                <span className="h-7 w-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Mail className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                  <dt className="text-xs text-slate-500">Email</dt>
                  <dd className="font-medium text-slate-800 break-all">
                    {user?.email}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="h-7 w-7 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="h-3.5 w-3.5" />
                </span>
                <div>
                  <dt className="text-xs text-slate-500">Employee ID</dt>
                  <dd className="font-medium text-slate-800">
                    {user?.employeeId}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="h-7 w-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Building2 className="h-3.5 w-3.5" />
                </span>
                <div>
                  <dt className="text-xs text-slate-500">Department</dt>
                  <dd className="font-medium text-slate-800">
                    {user?.department || 'Not assigned'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="h-7 w-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Briefcase className="h-3.5 w-3.5" />
                </span>
                <div>
                  <dt className="text-xs text-slate-500">Designation</dt>
                  <dd className="font-medium text-slate-800">
                    {user?.designation || 'Not assigned'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="h-7 w-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Phone className="h-3.5 w-3.5" />
                </span>
                <div>
                  <dt className="text-xs text-slate-500">Phone</dt>
                  <dd className="font-medium text-slate-800">
                    {user?.phone || 'Not provided'}
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          {/* Placeholder Status Card */}
          <section className="lg:col-span-2 bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] p-6 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200/80 px-3 py-1 text-xs font-semibold text-teal-800">
                <span className="h-2 w-2 rounded-full bg-teal-500 animate-pulse" />
                Task 1 Authentication Complete
              </div>
              <h2 className="mt-4 text-lg font-bold text-slate-900">
                {placeholderTitle}
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {placeholderDescription}
              </p>

              {upcomingItems.length > 0 && (
                <div className="mt-6">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Planned Modules
                  </p>
                  <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {upcomingItems.map((item, idx) => (
                      <li
                        key={item}
                        className={`rounded-xl border border-slate-200/70 border-l-4 px-4 py-3 text-sm font-medium text-slate-700 transition-colors ${
                          moduleAccentStyles[idx % moduleAccentStyles.length]
                        }`}
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
              <span>
                Account Status:{' '}
                <strong className="text-teal-700">
                  {user?.isActive ? 'Active' : 'Inactive'}
                </strong>
              </span>
              <span>
                Password Policy:{' '}
                <strong className="text-blue-700">
                  {user?.mustChangePassword ? 'Change Required' : 'Up to date'}
                </strong>
              </span>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
