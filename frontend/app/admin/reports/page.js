'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  BadgeCheck,
  Calendar,
  CalendarDays,
  Clock,
  FileBarChart2,
  Loader2,
  Printer,
  RefreshCw,
  Timer,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import { getAttendanceReportApi, getEmployeesApi } from '@/lib/api';
import {
  formatDisplayDate,
  formatDuration,
  formatTime,
} from '@/lib/formatters';

function getCurrentMonthValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function formatMonthLabel(monthStr) {
  if (!monthStr || !/^\d{4}-\d{2}$/.test(monthStr)) return monthStr || '';
  const [year, month] = monthStr.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
  }).format(new Date(year, month - 1, 1));
}

export default function AdminReportsPage() {
  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [employeesError, setEmployeesError] = useState('');

  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthValue);

  const [report, setReport] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [reportError, setReportError] = useState('');

  const generateReport = useCallback(async (employeeId, month) => {
    if (!employeeId) {
      setReportError('Please select an employee.');
      return;
    }
    if (!month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      setReportError('Please select a valid month.');
      return;
    }

    setGenerating(true);
    setReportError('');
    try {
      const data = await getAttendanceReportApi(employeeId, month);
      setReport(data);
    } catch (err) {
      setReport(null);
      setReportError(
        err?.message || 'Failed to generate attendance report. Please try again.'
      );
    } finally {
      setGenerating(false);
    }
  }, []);

  const loadEmployees = useCallback(async () => {
    setLoadingEmployees(true);
    setEmployeesError('');
    try {
      const data = await getEmployeesApi();
      const list = data.employees || [];
      setEmployees(list);

      if (list.length > 0) {
        const params =
          typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search)
            : null;
        const preselected = params?.get('employeeId') || '';
        const matched = list.find((emp) => emp._id === preselected);
        const initialId = matched ? matched._id : list[0]._id;
        setSelectedEmployeeId(initialId);

        // Auto-generate immediately if navigated directly from an employee profile
        if (matched) {
          generateReport(matched._id, getCurrentMonthValue());
        }
      } else {
        setSelectedEmployeeId('');
      }
    } catch (err) {
      setEmployeesError(
        err?.message || 'Unable to load employees list. Please try again.'
      );
    } finally {
      setLoadingEmployees(false);
    }
  }, [generateReport]);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  const handleSubmit = (e) => {
    e.preventDefault();
    generateReport(selectedEmployeeId, selectedMonth);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Attendance Reports
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Generate monthly employee attendance reports with daily session
            breakdowns and total hours worked.
          </p>
        </div>

        {report && (
          <button
            type="button"
            onClick={() => window.print()}
            className="print:hidden inline-flex items-center justify-center gap-2 self-start sm:self-auto rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-sky-50 hover:border-sky-200 hover:text-blue-700 shadow-sm transition"
          >
            <Printer className="h-4 w-4 text-blue-600" />
            Print Report
          </button>
        )}
      </div>

      {/* Filter Controls Card */}
      <section className="print:hidden bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_8px_30px_rgba(15,23,42,0.06)] overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-teal-500 to-amber-400" />

        <div className="p-6">
          {employeesError ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-700"
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
                <span>{employeesError}</span>
              </div>
              <button
                type="button"
                onClick={loadEmployees}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100/60 transition"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          ) : loadingEmployees ? (
            <div className="py-6 flex items-center justify-center gap-2.5 text-sm text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
              Loading employees...
            </div>
          ) : employees.length === 0 ? (
            <div className="py-6 text-center">
              <div className="mx-auto h-11 w-11 rounded-2xl bg-sky-50 text-blue-600 flex items-center justify-center">
                <Users className="h-5 w-5" />
              </div>
              <h2 className="mt-3 text-base font-semibold text-slate-900">
                No employees available yet
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Add at least one employee before generating monthly attendance
                reports.
              </p>
              <Link
                href="/admin/employees"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-sky-600 to-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:from-blue-700 hover:via-sky-700 hover:to-teal-700 transition"
              >
                <UserPlus className="h-4 w-4" />
                Go to Employees
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
            >
              {/* Employee Dropdown */}
              <div className="md:col-span-6">
                <label
                  htmlFor="report-employee"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Select Employee
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                    <User className="h-4 w-4 text-blue-500/80" />
                  </div>
                  <select
                    id="report-employee"
                    value={selectedEmployeeId}
                    onChange={(e) => setSelectedEmployeeId(e.target.value)}
                    disabled={generating}
                    className="block w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-8 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100 transition"
                  >
                    {employees.map((emp) => (
                      <option key={emp._id} value={emp._id}>
                        {emp.employeeId} — {emp.fullName}
                        {emp.department ? ` (${emp.department})` : ''}
                        {!emp.isActive ? ' [Inactive]' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Month Picker */}
              <div className="md:col-span-3">
                <label
                  htmlFor="report-month"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Select Month
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                    <Calendar className="h-4 w-4 text-blue-500/80" />
                  </div>
                  <input
                    id="report-month"
                    type="month"
                    required
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    disabled={generating}
                    className="block w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100 transition"
                  />
                </div>
              </div>

              {/* Generate Button */}
              <div className="md:col-span-3">
                <button
                  type="submit"
                  disabled={generating || !selectedEmployeeId || !selectedMonth}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-sky-600 to-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:from-blue-700 hover:via-sky-700 hover:to-teal-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition"
                >
                  {generating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <FileBarChart2 className="h-4 w-4" />
                      Generate Report
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* Report Error Banner */}
      {reportError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-700"
        >
          <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          <span>{reportError}</span>
        </div>
      )}

      {/* Report Loading State */}
      {generating && !report && (
        <div className="bg-white/90 rounded-2xl border border-white p-16 flex flex-col items-center justify-center text-slate-500 shadow-sm">
          <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
          <p className="mt-3 text-sm font-medium">
            Compiling monthly attendance report...
          </p>
        </div>
      )}

      {/* Initial Prompt before first report */}
      {!generating && !report && !reportError && employees.length > 0 && (
        <div className="bg-white/85 backdrop-blur-sm rounded-2xl border border-white p-14 text-center shadow-[0_6px_24px_rgba(15,23,42,0.04)]">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-sky-50 text-blue-600 flex items-center justify-center">
            <FileBarChart2 className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            Select an employee and month
          </h2>
          <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
            Choose an employee and month above, then click{' '}
            <strong className="text-slate-700">Generate Report</strong> to view
            the daily breakdown and monthly hours summary.
          </p>
        </div>
      )}

      {/* Generated Report Output */}
      {report && (
        <div className="space-y-6">
          {/* Monthly Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Total Monthly Hours */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] p-5 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Total Monthly Hours
                </p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                  {report.monthlyTotalHoursFormatted}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {formatMonthLabel(report.month)} · {report.totalSessions || 0}{' '}
                  {report.totalSessions === 1 ? 'session' : 'sessions'}
                </p>
              </div>
              <div className="h-11 w-11 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                <Timer className="h-5 w-5" />
              </div>
            </div>

            {/* Total Days Worked */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] p-5 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Total Days Worked
                </p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-blue-700">
                  {report.totalDaysWorked}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Distinct days with recorded attendance
                </p>
              </div>
              <div className="h-11 w-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <CalendarDays className="h-5 w-5" />
              </div>
            </div>

            {/* Employee Info */}
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] p-5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Employee
                </p>
                <p className="mt-2 text-lg font-bold text-slate-900 truncate">
                  {report.employee.fullName}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
                  <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 font-mono font-semibold text-slate-800">
                    {report.employee.employeeId}
                  </span>
                  {report.employee.department && (
                    <span>· {report.employee.department}</span>
                  )}
                  {report.employee.designation && (
                    <span className="text-slate-500">
                      ({report.employee.designation})
                    </span>
                  )}
                </div>
              </div>
              <div className="h-11 w-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <BadgeCheck className="h-5 w-5" />
              </div>
            </div>
          </div>

          {/* Daily Breakdown Table */}
          <section className="bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Clock className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Daily Breakdown — {formatMonthLabel(report.month)}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {report.employee.fullName} ({report.employee.employeeId})
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200/80 px-3 py-1 text-xs font-semibold text-teal-800">
                Monthly Total: {report.monthlyTotalHoursFormatted}
              </span>
            </div>

            {report.dailyBreakdown.length === 0 ? (
              <div className="py-16 px-6 text-center">
                <div className="mx-auto h-12 w-12 rounded-2xl bg-sky-50 text-blue-600 flex items-center justify-center">
                  <CalendarDays className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  No attendance records for {formatMonthLabel(report.month)}
                </h3>
                <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
                  {report.employee.fullName} does not have any check-in or
                  check-out sessions recorded during this month.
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
                        Sessions (Check-In → Check-Out)
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                      >
                        Daily Total Hours
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white/60">
                    {report.dailyBreakdown.map((day) => (
                      <tr
                        key={day.date}
                        className="hover:bg-sky-50/40 transition-colors align-top"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <p className="text-sm font-semibold text-slate-900">
                            {formatDisplayDate(day.date)}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {day.sessions.length}{' '}
                            {day.sessions.length === 1 ? 'session' : 'sessions'}
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <div className="space-y-2">
                            {day.sessions.map((session, idx) => {
                              const isActive = !session.checkOutTime;
                              return (
                                <div
                                  key={session._id}
                                  className="flex flex-wrap items-center gap-2 text-sm"
                                >
                                  {day.sessions.length > 1 && (
                                    <span className="inline-flex items-center justify-center rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600">
                                      #{idx + 1}
                                    </span>
                                  )}
                                  <span className="font-medium text-slate-800">
                                    {formatTime(session.checkInTime)}
                                  </span>
                                  <span className="text-slate-400">→</span>
                                  {isActive ? (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                      Active
                                    </span>
                                  ) : (
                                    <>
                                      <span className="font-medium text-slate-800">
                                        {formatTime(session.checkOutTime)}
                                      </span>
                                      <span className="text-xs text-slate-500">
                                        ({formatDuration(session.durationMinutes)})
                                      </span>
                                    </>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <span className="inline-flex items-center rounded-lg bg-sky-50 border border-sky-200/80 px-3 py-1 text-sm font-bold text-blue-800">
                            {day.totalHoursFormatted}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-50/90 border-t-2 border-slate-200/80">
                    <tr>
                      <td
                        colSpan={2}
                        className="px-6 py-4 text-sm font-bold text-slate-900"
                      >
                        Monthly Total ({report.totalDaysWorked}{' '}
                        {report.totalDaysWorked === 1 ? 'day' : 'days'})
                      </td>
                      <td className="px-6 py-4 text-right text-base font-bold text-teal-800">
                        {report.monthlyTotalHoursFormatted}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
