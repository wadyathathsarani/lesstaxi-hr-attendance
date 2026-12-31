'use client';

import ProtectedRoute from '@/components/ProtectedRoute';
import EmployeeLayoutShell from '@/components/EmployeeLayoutShell';

export default function EmployeeLayout({ children }) {
  return (
    <ProtectedRoute allowedRoles={['employee']}>
      <EmployeeLayoutShell>{children}</EmployeeLayoutShell>
    </ProtectedRoute>
  );
}
