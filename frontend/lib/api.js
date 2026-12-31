const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:5000/api';

const TOKEN_STORAGE_KEY = 'lesstaxi_hr_token';

export class ApiError extends Error {
  constructor(message, status = 500, errors = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

export function getStoredToken() {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  if (typeof window === 'undefined') return;
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function clearStoredToken() {
  setStoredToken(null);
}

export async function apiRequest(endpoint, options = {}) {
  const {
    method = 'GET',
    body,
    headers = {},
    token: explicitToken,
    skipAuth = false,
  } = options;

  const requestHeaders = {
    'Content-Type': 'application/json',
    ...headers,
  };

  if (!skipAuth) {
    const token = explicitToken ?? getStoredToken();
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: requestHeaders,
      credentials: 'include',
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new ApiError(
      'Unable to connect to the server. Please verify the backend is running.',
      0
    );
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const message =
      data?.message ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, data?.errors || []);
  }

  return data;
}

// Auth API
export async function loginApi(email, password) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
    skipAuth: true,
  });
}

export async function changePasswordApi(currentPassword, newPassword) {
  return apiRequest('/auth/change-password', {
    method: 'POST',
    body: { currentPassword, newPassword },
  });
}

export async function getMeApi() {
  return apiRequest('/auth/me', {
    method: 'GET',
  });
}

export async function logoutApi() {
  return apiRequest('/auth/logout', {
    method: 'POST',
  });
}

// Admin Employee Management API
export async function getEmployeesApi(search = '') {
  const trimmed = search.trim();
  const query = trimmed ? `?search=${encodeURIComponent(trimmed)}` : '';
  return apiRequest(`/employees${query}`, {
    method: 'GET',
  });
}

export async function getEmployeeByIdApi(id) {
  return apiRequest(`/employees/${encodeURIComponent(id)}`, {
    method: 'GET',
  });
}

export async function createEmployeeApi(payload) {
  return apiRequest('/employees', {
    method: 'POST',
    body: payload,
  });
}

export async function updateEmployeeApi(id, payload) {
  return apiRequest(`/employees/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: payload,
  });
}

export async function deactivateEmployeeApi(id) {
  return apiRequest(`/employees/${encodeURIComponent(id)}/deactivate`, {
    method: 'PATCH',
  });
}

export async function reactivateEmployeeApi(id) {
  return apiRequest(`/employees/${encodeURIComponent(id)}/reactivate`, {
    method: 'PATCH',
  });
}

// Employee Attendance API
export async function checkInApi() {
  return apiRequest('/attendance/check-in', {
    method: 'POST',
  });
}

export async function checkOutApi() {
  return apiRequest('/attendance/check-out', {
    method: 'POST',
  });
}

export async function getTodayAttendanceApi() {
  return apiRequest('/attendance/today', {
    method: 'GET',
  });
}

export async function getAttendanceHistoryApi(month = '') {
  const trimmed = month.trim();
  const query = trimmed ? `?month=${encodeURIComponent(trimmed)}` : '';
  return apiRequest(`/attendance/history${query}`, {
    method: 'GET',
  });
}

// Admin Attendance Reports API
export async function getAttendanceReportApi(employeeId, month) {
  const params = new URLSearchParams({
    employeeId: String(employeeId || '').trim(),
    month: String(month || '').trim(),
  });
  return apiRequest(`/reports/attendance?${params.toString()}`, {
    method: 'GET',
  });
}
