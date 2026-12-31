'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  FileBarChart2,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const NAV_ITEMS = [
  {
    label: 'Dashboard',
    href: '/admin/dashboard',
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: 'Employees',
    href: '/admin/employees',
    icon: Users,
    exact: false,
  },
  {
    label: 'Attendance Reports',
    href: '/admin/reports',
    icon: FileBarChart2,
    exact: false,
  },
];

export default function AdminLayoutShell({ children }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
  };

  const isActive = (item) => {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname?.startsWith(`${item.href}/`);
  };

  const initials = user?.fullName
    ? user.fullName
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'AD';

  return (
    <div className="min-h-screen bg-dashboard-canvas flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="print:hidden hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white/90 backdrop-blur-md border-r border-slate-200/80 shadow-[4px_0_24px_rgba(15,23,42,0.03)] z-20">
        {/* Brand */}
        <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-100">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 via-sky-600 to-teal-500 text-white flex items-center justify-center font-bold text-xs tracking-tight shadow-sm shadow-blue-600/20">
            LT
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 leading-tight">
              LessTaxi HR
            </p>
            <p className="text-[11px] font-medium text-blue-600 leading-tight">
              Admin Portal
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-5 space-y-1.5" aria-label="Admin Navigation">
          <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Management
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-gradient-to-r from-blue-600 via-sky-600 to-teal-600 text-white shadow-md shadow-blue-600/20'
                    : 'text-slate-600 hover:bg-sky-50/80 hover:text-blue-700'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${active ? 'text-white' : 'text-slate-400'}`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Admin User Footer */}
        <div className="p-3 border-t border-slate-100 space-y-2">
          <div className="flex items-center gap-3 px-2.5 py-2 rounded-xl bg-slate-50/90 border border-slate-200/70">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-blue-600 to-teal-500 text-white flex items-center justify-center text-xs font-semibold shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">
                {user?.fullName}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {user?.employeeId} · Admin
              </p>
            </div>
          </div>

          <Link
            href="/change-password"
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-sky-50/70 hover:text-blue-700 transition-colors"
          >
            <KeyRound className="h-4 w-4 text-blue-500" />
            <span>Change Password</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-60 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>{loggingOut ? 'Signing out...' : 'Logout'}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="print:hidden lg:hidden bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30">
        <div className="px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 via-sky-600 to-teal-500 text-white flex items-center justify-center font-bold text-xs shadow-sm">
              LT
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 leading-tight">
                LessTaxi HR
              </p>
              <p className="text-[11px] font-medium text-blue-600 leading-tight">
                Admin Portal
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile Dropdown Nav */}
        {mobileMenuOpen && (
          <div className="px-4 pb-4 pt-2 border-t border-slate-100 bg-white space-y-1.5 shadow-lg">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 to-teal-600 text-white'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              <Link
                href="/change-password"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700"
              >
                <KeyRound className="h-3.5 w-3.5 text-blue-500" />
                Password
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 text-xs font-medium text-white"
              >
                <LogOut className="h-3.5 w-3.5 text-amber-400" />
                {loggingOut ? 'Signing out...' : 'Logout'}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 print:pl-0 flex flex-col min-w-0">
        {/* Desktop subtle top bar */}
        <div className="print:hidden hidden lg:flex h-16 px-8 items-center justify-between bg-white/70 backdrop-blur-md border-b border-slate-200/70 sticky top-0 z-10">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span className="h-2 w-2 rounded-full bg-teal-500" />
            <span>LessTaxi Mini HR &amp; Attendance System</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-sky-200/80">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
              Administrator
            </span>
          </div>
        </div>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
          {children}
        </main>
      </div>
    </div>
  );
}
