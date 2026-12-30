'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Loader2,
  Pencil,
  RefreshCw,
  Search,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  X,
} from 'lucide-react';
import { getEmployeesApi } from '@/lib/api';
import EmployeeFormModal from '@/components/EmployeeFormModal';
import ConfirmStatusModal from '@/components/ConfirmStatusModal';

export default function AdminEmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Modal states
  const [formModal, setFormModal] = useState({
    open: false,
    mode: 'create',
    employee: null,
  });
  const [statusModal, setStatusModal] = useState({
    open: false,
    action: 'deactivate',
    employee: null,
  });

  // Debounce search input for smooth real-time API filtering
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchEmployees = useCallback(async (searchQuery) => {
    setLoading(true);
    setError('');
    try {
      const data = await getEmployeesApi(searchQuery);
      setEmployees(data.employees || []);
    } catch (err) {
      setError(err?.message || 'Failed to load employees. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees(debouncedSearch);
  }, [debouncedSearch, fetchEmployees]);

  const showSuccessBanner = (message) => {
    if (!message) return;
    setFeedback(message);
    setTimeout(() => {
      setFeedback((current) => (current === message ? '' : current));
    }, 4500);
  };

  const handleSavedEmployee = (_savedEmployee, message) => {
    showSuccessBanner(message);
    fetchEmployees(debouncedSearch);
  };

  const handleStatusUpdated = (updatedEmployee, message) => {
    showSuccessBanner(message);
    setEmployees((prev) =>
      prev.map((item) =>
        item._id === updatedEmployee._id ? updatedEmployee : item
      )
    );
  };

  const activeCount = employees.filter((e) => e.isActive).length;
  const inactiveCount = employees.length - activeCount;

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Employees
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, search, update, and manage employee accounts across the
            organization.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setFormModal({ open: true, mode: 'create', employee: null })
          }
          className="inline-flex items-center justify-center gap-2 self-start sm:self-auto rounded-xl bg-gradient-to-r from-blue-600 via-sky-600 to-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:from-blue-700 hover:via-sky-700 hover:to-teal-700 transition"
        >
          <UserPlus className="h-4 w-4" />
          Add Employee
        </button>
      </div>

      {/* Feedback & Error Banners */}
      {feedback && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50/95 px-4 py-3 text-sm text-teal-800 shadow-sm"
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
            onClick={() => fetchEmployees(debouncedSearch)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100/60 transition"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* Search & Summary Toolbar */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-white shadow-[0_6px_24px_rgba(15,23,42,0.05)] overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
              ) : (
                <Search className="h-4 w-4 text-slate-400" />
              )}
            </div>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search employees by full name..."
              aria-label="Search employees by full name"
              className="block w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Count Pills */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-slate-700">
              <Users className="h-3.5 w-3.5 text-blue-600" />
              Showing {employees.length}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200/70 px-3 py-1.5 text-teal-800">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
              {activeCount} Active
            </span>
            {inactiveCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200/70 px-3 py-1.5 text-rose-700">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                {inactiveCount} Inactive
              </span>
            )}
          </div>
        </div>

        {/* Table Content */}
        {loading && employees.length === 0 ? (
          <div className="py-16 flex flex-col items-center justify-center text-slate-500">
            <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
            <p className="mt-3 text-sm font-medium">Loading employees...</p>
          </div>
        ) : employees.length === 0 ? (
          <div className="py-16 px-4 text-center">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-sky-50 text-blue-600 flex items-center justify-center">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              No employees found
            </h3>
            <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
              {debouncedSearch
                ? `No employee matches "${debouncedSearch}". Try a different name or clear the search filter.`
                : 'Get started by adding your first employee account.'}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              {debouncedSearch ? (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
                >
                  Clear search
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setFormModal({ open: true, mode: 'create', employee: null })
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-sky-600 to-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:from-blue-700 hover:via-sky-700 hover:to-teal-700 transition"
                >
                  <UserPlus className="h-4 w-4" />
                  Add First Employee
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50/80">
                <tr>
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Employee ID
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Full Name
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Email
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Department
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Designation
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Status
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white/60">
                {employees.map((emp) => {
                  const initials = emp.fullName
                    ? emp.fullName
                        .split(' ')
                        .map((p) => p[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()
                    : 'EM';

                  return (
                    <tr
                      key={emp._id}
                      className="hover:bg-sky-50/40 transition-colors"
                    >
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-mono font-semibold text-slate-800">
                          {emp.employeeId}
                        </span>
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-teal-500 text-white flex items-center justify-center text-xs font-semibold shrink-0">
                            {initials}
                          </div>
                          <div>
                            <Link
                              href={`/admin/employees/${emp._id}`}
                              className="text-sm font-semibold text-slate-900 hover:text-blue-600 transition-colors"
                            >
                              {emp.fullName}
                            </Link>
                            {emp.mustChangePassword && emp.isActive && (
                              <p className="text-[11px] text-amber-600 font-medium">
                                Pending first login
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-600">
                        {emp.email}
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-700">
                        {emp.department || (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-700">
                        {emp.designation || (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap">
                        {emp.isActive ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-1 text-xs font-semibold text-teal-800">
                            <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                            Inactive
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Link
                            href={`/admin/employees/${emp._id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50 hover:border-sky-200 hover:text-blue-700 transition"
                            title="View profile"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View</span>
                          </Link>

                          <button
                            type="button"
                            onClick={() =>
                              setFormModal({
                                open: true,
                                mode: 'edit',
                                employee: emp,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-amber-50 hover:border-amber-200 hover:text-amber-800 transition"
                            title="Edit employee"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>

                          {emp.isActive ? (
                            <button
                              type="button"
                              onClick={() =>
                                setStatusModal({
                                  open: true,
                                  action: 'deactivate',
                                  employee: emp,
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 transition"
                              title="Deactivate employee"
                            >
                              <UserX className="h-3.5 w-3.5" />
                              <span>Deactivate</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setStatusModal({
                                  open: true,
                                  action: 'reactivate',
                                  employee: emp,
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50/70 px-2.5 py-1.5 text-xs font-medium text-teal-800 hover:bg-teal-100 transition"
                              title="Reactivate employee"
                            >
                              <UserCheck className="h-3.5 w-3.5" />
                              <span>Reactivate</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Employee Modal */}
      <EmployeeFormModal
        isOpen={formModal.open}
        mode={formModal.mode}
        employee={formModal.employee}
        onClose={() =>
          setFormModal({ open: false, mode: 'create', employee: null })
        }
        onSaved={handleSavedEmployee}
      />

      {/* Deactivate / Reactivate Confirmation Modal */}
      <ConfirmStatusModal
        isOpen={statusModal.open}
        employee={statusModal.employee}
        action={statusModal.action}
        onClose={() =>
          setStatusModal({ open: false, action: 'deactivate', employee: null })
        }
        onCompleted={handleStatusUpdated}
      />
    </div>
  );
}
