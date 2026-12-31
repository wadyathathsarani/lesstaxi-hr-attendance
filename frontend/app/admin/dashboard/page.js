'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  FileBarChart2,
  Mail,
  Phone,
  User,
  UserCheck,
  UserMinus,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getEmployeesApi } from '@/lib/api';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      try {
        const data = await getEmployeesApi();
        if (!active) return;
        const list = data.employees || [];
        const activeCount = list.filter((emp) => emp.isActive).length;
        setStats({
          total: list.length,
          active: activeCount,
          inactive: list.length - activeCount,
        });
      } catch {
        // Keep defaults if fetch fails
      } finally {
        if (active) setLoadingStats(false);
      }
    };
    loadStats();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Executive Welcome Banner */}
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
              Admin Dashboard
            </h1>
            <p className="mt-2 text-sm text-sky-100/90 max-w-2xl leading-relaxed">
              Manage employee accounts, onboard new team members, and keep your
              organization directory up to date.
            </p>
          </div>
          <div className="inline-flex items-center gap-3 self-start sm:self-center rounded-xl bg-white/10 backdrop-blur-md px-4 py-3 border border-white/20">
            <BadgeCheck className="h-5 w-5 text-amber-300 shrink-0" />
            <div className="text-left">
              <p className="text-[11px] uppercase tracking-wider text-sky-200">
                Admin ID
              </p>
              <p className="text-sm font-semibold text-white tracking-wide">
                {user?.employeeId}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Employees
            </p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900">
              {loadingStats ? '—' : stats.total}
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Active Accounts
            </p>
            <p className="mt-1.5 text-2xl font-bold text-teal-700">
              {loadingStats ? '—' : stats.active}
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
            <UserCheck className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Inactive Accounts
            </p>
            <p className="mt-1.5 text-2xl font-bold text-slate-700">
              {loadingStats ? '—' : stats.inactive}
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <UserMinus className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Grid: Admin Profile & Quick Actions */}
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
                : 'AD'}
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
                <dd className="font-medium text-slate-800">{user?.employeeId}</dd>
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

        {/* Admin Workspace Quick Links */}
        <section className="lg:col-span-2 bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] p-6 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200/80 px-3 py-1 text-xs font-semibold text-teal-800">
              <span className="h-2 w-2 rounded-full bg-teal-500 animate-pulse" />
              All HR Modules Active
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              Admin HR Workspace
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Manage employee accounts, onboard new hires with temporary
              credentials, and generate monthly attendance breakdown reports for
              any employee.
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link
                href="/admin/employees"
                className="group rounded-2xl border border-slate-200/80 border-l-4 border-l-blue-500 bg-blue-50/40 hover:bg-blue-50/80 p-5 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="h-10 w-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
                    <Users className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-blue-600 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-slate-900">
                  Employee Management
                </h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Add, search, view, edit, and deactivate or reactivate employee
                  accounts.
                </p>
              </Link>

              <Link
                href="/admin/reports"
                className="group rounded-2xl border border-slate-200/80 border-l-4 border-l-teal-500 bg-teal-50/40 hover:bg-teal-50/80 p-5 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="h-10 w-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-sm">
                    <FileBarChart2 className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-teal-600 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-slate-900">
                  Attendance Reports
                </h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Generate monthly daily-breakdown attendance reports and review
                  total hours worked.
                </p>
              </Link>
            </div>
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
    </div>
  );
}
