'use client';

import ProtectedRoute from '@/components/ProtectedRoute';
import AdminLayoutShell from '@/components/AdminLayoutShell';

export default function AdminLayout({ children }) {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminLayoutShell>{children}</AdminLayoutShell>
    </ProtectedRoute>
  );
}
