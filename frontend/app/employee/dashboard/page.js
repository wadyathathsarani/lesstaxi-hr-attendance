'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  History,
  Loader2,
  LogIn,
  LogOut,
  RefreshCw,
  Timer,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  checkInApi,
  checkOutApi,
  getAttendanceHistoryApi,
  getTodayAttendanceApi,
} from '@/lib/api';
import {
  formatDisplayDate,
  formatDuration,
  formatLiveClock,
  formatTime,
  getElapsedMinutes,
} from '@/lib/formatters';

export default function EmployeeDashboardPage() {
  const { user } = useAuth();

  const [now, setNow] = useState(null);
  const [todayData, setTodayData] = useState({
    date: '',
    isCheckedIn: false,
    activeSession: null,
    totalMinutesToday: 0,
    sessions: [],
  });
  const [historyRecords, setHistoryRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Live clock initialized on client to prevent SSR hydration mismatch
  useEffect(() => {
    setNow(new Date());
    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => {
      setToast((current) => (current === message ? '' : current));
    }, 4500);
  };

  const loadAttendanceData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [todayRes, historyRes] = await Promise.all([
        getTodayAttendanceApi(),
        getAttendanceHistoryApi(),
      ]);

      setTodayData({
        date: todayRes.date || '',
        isCheckedIn: Boolean(todayRes.isCheckedIn),
        activeSession: todayRes.activeSession || null,
        totalMinutesToday: todayRes.totalMinutesToday || 0,
        sessions: todayRes.sessions || [],
      });
      setHistoryRecords(historyRes.records || []);
    } catch (err) {
      setError(
        err?.message || 'Unable to load your attendance data. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAttendanceData();
  }, [loadAttendanceData]);

  const handleCheckIn = async () => {
    setError('');
    setActionLoading(true);
    try {
      const res = await checkInApi();
      showToast(
        `Checked in at ${formatTime(res.session?.checkInTime)}. Have a productive session!`
      );
      await loadAttendanceData();
    } catch (err) {
      setError(err?.message || 'Check-in failed. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setError('');
    setActionLoading(true);
    try {
      const res = await checkOutApi();
      const durationText = formatDuration(res.session?.durationMinutes || 0);
      showToast(
        `Checked out at ${formatTime(res.session?.checkOutTime)} · Session duration: ${durationText}.`
      );
      await loadAttendanceData();
    } catch (err) {
      setError(err?.message || 'Check-out failed. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const nowMs = now ? now.getTime() : Date.now();
  const activeElapsedMinutes =
    todayData.isCheckedIn && todayData.activeSession
      ? getElapsedMinutes(todayData.activeSession.checkInTime, nowMs)
      : 0;

  // Include active session elapsed time if active session belongs to today
  const activeSessionIsToday =
    todayData.activeSession && todayData.activeSession.date === todayData.date;
  const liveTotalMinutesToday =
    (todayData.totalMinutesToday || 0) +
    (activeSessionIsToday ? activeElapsedMinutes : 0);

  const completedTodayCount = todayData.sessions.filter(
    (s) => s.checkOutTime !== null
  ).length;

  const recentHistory = historyRecords.slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Greeting & Live Clock Banner */}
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
              Welcome, {user?.fullName}
            </p>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Daily Attendance
            </h1>
            <p className="mt-1.5 text-sm text-sky-100/90">
              {user?.designation || 'Employee'}
              {user?.department ? ` · ${user.department}` : ''} ·{' '}
              <span className="font-mono text-amber-200">
                {user?.employeeId}
              </span>
            </p>
          </div>

          {/* Live Clock Widget */}
          <div className="self-start sm:self-center rounded-2xl bg-white/10 backdrop-blur-md px-5 py-3.5 border border-white/20 text-left sm:text-right min-w-[205px]">
            <p className="text-xs font-medium text-sky-200 flex items-center sm:justify-end gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-amber-300" />
              {now ? formatDisplayDate(now.toISOString()) : 'Loading date...'}
            </p>
            <p className="mt-1 text-2xl font-bold font-mono tracking-tight text-white tabular-nums">
              {now ? formatLiveClock(now) : '--:--:--'}
            </p>
          </div>
        </div>
      </section>

      {/* Toast & Error Alerts */}
      {toast && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/95 px-4 py-3.5 text-sm text-emerald-900 shadow-sm"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <span className="font-medium">{toast}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast('')}
            aria-label="Dismiss notification"
            className="p-1 text-emerald-600 hover:text-emerald-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-700"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadAttendanceData}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100/60 transition"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      )}

      {/* Status & Action Card + Today's Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Status & Check-In / Check-Out Action Card */}
        <section className="lg:col-span-2 bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_8px_30px_rgba(15,23,42,0.06)] overflow-hidden">
          <div
            className={`h-1.5 w-full ${
              todayData.isCheckedIn
                ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500'
                : 'bg-gradient-to-r from-amber-400 via-sky-500 to-blue-600'
            }`}
          />

          <div className="p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Current Status
                </span>
                {loading ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Checking...
                  </span>
                ) : todayData.isCheckedIn ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    Checked In
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-800">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    Not Checked In
                  </span>
                )}
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {todayData.isCheckedIn
                    ? 'You are currently on the clock'
                    : 'Ready to start your work session?'}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {todayData.isCheckedIn && todayData.activeSession ? (
                    <>
                      Checked in at{' '}
                      <strong className="text-slate-900">
                        {formatTime(todayData.activeSession.checkInTime)}
                      </strong>
                      {todayData.activeSession.date !== todayData.date
                        ? ` (${formatDisplayDate(todayData.activeSession.date)})`
                        : ''}{' '}
                      · Active for{' '}
                      <strong className="text-emerald-700">
                        {formatDuration(activeElapsedMinutes)}
                      </strong>
                    </>
                  ) : (
                    'Click Check In to record your start time. Multiple sessions per day are supported.'
                  )}
                </p>
              </div>
            </div>

            {/* Large Primary Action Button */}
            <div className="shrink-0">
              {todayData.isCheckedIn ? (
                <button
                  type="button"
                  onClick={handleCheckOut}
                  disabled={loading || actionLoading}
                  className="w-full sm:w-auto min-w-[180px] inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 px-6 py-4 text-base font-semibold text-white shadow-lg shadow-rose-600/25 hover:from-rose-700 hover:via-rose-600 hover:to-amber-600 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition"
                >
                  {actionLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Checking Out...
                    </>
                  ) : (
                    <>
                      <LogOut className="h-5 w-5" />
                      Check Out
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCheckIn}
                  disabled={loading || actionLoading}
                  className="w-full sm:w-auto min-w-[180px] inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-blue-600 via-sky-600 to-teal-600 px-6 py-4 text-base font-semibold text-white shadow-lg shadow-blue-600/25 hover:from-blue-700 hover:via-sky-700 hover:to-teal-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition"
                >
                  {actionLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Checking In...
                    </>
                  ) : (
                    <>
                      <LogIn className="h-5 w-5" />
                      Check In
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Today's Total Hours Worked Card */}
        <section className="bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_8px_30px_rgba(15,23,42,0.06)] p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Today&apos;s Hours Worked
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                {loading ? '—' : formatDuration(liveTotalMinutesToday)}
              </p>
            </div>
            <div className="h-11 w-11 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
              <Timer className="h-5 w-5" />
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>
              Sessions today:{' '}
              <strong className="text-slate-900">
                {todayData.sessions.length}
              </strong>
            </span>
            <span>
              Completed:{' '}
              <strong className="text-teal-700">{completedTodayCount}</strong>
            </span>
          </div>
        </section>
      </div>

      {/* Today's Sessions List */}
      <section className="bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Clock className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Today&apos;s Sessions
              </h2>
              <p className="text-xs text-slate-500">
                {todayData.date
                  ? formatDisplayDate(todayData.date)
                  : 'Recorded work sessions for today'}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center rounded-full bg-sky-50 border border-sky-200/80 px-3 py-1 text-xs font-semibold text-blue-700">
            {todayData.sessions.length}{' '}
            {todayData.sessions.length === 1 ? 'Session' : 'Sessions'}
          </span>
        </div>

        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
            <p className="mt-2.5 text-sm">Loading today&apos;s sessions...</p>
          </div>
        ) : todayData.sessions.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <p className="text-sm font-semibold text-slate-800">
              No sessions recorded today yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Use the Check In button above when you start working.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {todayData.sessions.map((session, index) => {
              const isOpen = !session.checkOutTime;
              const sessionMinutes = isOpen
                ? getElapsedMinutes(session.checkInTime, nowMs)
                : session.durationMinutes || 0;

              return (
                <div
                  key={session._id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-sky-50/40 transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`h-9 w-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                        isOpen
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      #{index + 1}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900">
                        <span>{formatTime(session.checkInTime)}</span>
                        <span className="text-slate-400">→</span>
                        {isOpen ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Active
                          </span>
                        ) : (
                          <span>{formatTime(session.checkOutTime)}</span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {isOpen ? 'Session currently in progress' : 'Completed session'}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        isOpen
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      <Timer className="h-3.5 w-3.5" />
                      {formatDuration(sessionMinutes)}
                      {isOpen ? ' (live)' : ''}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Attendance History Table */}
      <section className="bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
              <History className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Attendance History
              </h2>
              <p className="text-xs text-slate-500">
                Your most recent check-in and check-out sessions
              </p>
            </div>
          </div>

          <Link
            href="/employee/history"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
          >
            View full history &amp; filter
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
            <p className="mt-2.5 text-sm">Loading attendance history...</p>
          </div>
        ) : recentHistory.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <div className="mx-auto h-11 w-11 rounded-2xl bg-sky-50 text-blue-600 flex items-center justify-center">
              <History className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-slate-900">
              No attendance records yet
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Once you check in and out, your work sessions will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50/80">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Date
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Check-In Time
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Check-Out Time
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Duration
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white/60">
                {recentHistory.map((record) => {
                  const isOpen = !record.checkOutTime;
                  return (
                    <tr
                      key={record._id}
                      className="hover:bg-sky-50/40 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900">
                        {formatDisplayDate(record.date)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                        {formatTime(record.checkInTime)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {isOpen ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Active
                          </span>
                        ) : (
                          <span className="text-slate-700">
                            {formatTime(record.checkOutTime)}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-slate-800">
                        {isOpen
                          ? formatDuration(
                              getElapsedMinutes(record.checkInTime, nowMs)
                            )
                          : formatDuration(record.durationMinutes || 0)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
