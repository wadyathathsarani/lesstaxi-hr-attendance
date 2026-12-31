'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  History,
  Loader2,
  RefreshCw,
  Timer,
  X,
} from 'lucide-react';
import { getAttendanceHistoryApi } from '@/lib/api';
import {
  formatDisplayDate,
  formatDuration,
  formatTime,
} from '@/lib/formatters';

export default function EmployeeHistoryPage() {
  const [selectedMonth, setSelectedMonth] = useState('');
  const [records, setRecords] = useState([]);
  const [totalMinutes, setTotalMinutes] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHistory = useCallback(async (monthFilter) => {
    setLoading(true);
    setError('');
    try {
      const data = await getAttendanceHistoryApi(monthFilter);
      setRecords(data.records || []);
      setTotalMinutes(data.totalMinutes || 0);
    } catch (err) {
      setError(
        err?.message || 'Unable to load attendance history. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory(selectedMonth);
  }, [selectedMonth, loadHistory]);

  const completedCount = records.filter((r) => r.checkOutTime !== null).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link
            href="/employee/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Daily Attendance
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Attendance History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review your recorded work sessions and filter by month.
          </p>
        </div>

        {/* Month Filter */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Calendar className="h-4 w-4 text-blue-500" />
            </div>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              aria-label="Filter by month"
              className="rounded-xl border border-slate-200 bg-white/90 py-2 pl-9 pr-3 text-sm text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          {selectedMonth && (
            <button
              type="button"
              onClick={() => setSelectedMonth('')}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
            >
              <X className="h-3.5 w-3.5" />
              All
            </button>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Sessions
            </p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900">
              {loading ? '—' : records.length}
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Clock className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Completed Sessions
            </p>
            <p className="mt-1.5 text-2xl font-bold text-teal-700">
              {loading ? '—' : completedCount}
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Hours Worked
            </p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900">
              {loading ? '—' : formatDuration(totalMinutes)}
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Timer className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Error Alert */}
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
            onClick={() => loadHistory(selectedMonth)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100/60 transition"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* History Table */}
      <section className="bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] overflow-hidden">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center text-slate-500">
            <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
            <p className="mt-3 text-sm font-medium">
              Loading attendance history...
            </p>
          </div>
        ) : records.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-sky-50 text-blue-600 flex items-center justify-center">
              <History className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              No attendance records found
            </h3>
            <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
              {selectedMonth
                ? `No sessions were recorded for ${selectedMonth}. Try selecting another month or viewing all records.`
                : 'Your attendance sessions will appear here after you check in on the Attendance page.'}
            </p>
            {selectedMonth && (
              <button
                type="button"
                onClick={() => setSelectedMonth('')}
                className="mt-5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
              >
                Show all months
              </button>
            )}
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
                    className="px-6 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Status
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
                {records.map((record) => {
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
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                        {isOpen ? (
                          <span className="text-emerald-700 font-medium">
                            In progress
                          </span>
                        ) : (
                          formatTime(record.checkOutTime)
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {isOpen ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                            Completed
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-slate-800">
                        {isOpen
                          ? '—'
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
