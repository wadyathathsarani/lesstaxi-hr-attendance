'use client';

import ProtectedRoute from '@/components/ProtectedRoute';
import DashboardShell from '@/components/DashboardShell';

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <DashboardShell
        title="Admin Dashboard"
        subtitle="Manage employees, monitor organization-wide attendance, and review HR analytics from one central workspace."
        roleLabel="Administrator"
        placeholderTitle="Admin Workspace Ready"
        placeholderDescription="Authentication, JWT verification, and role-based route protection are active. Upcoming tasks will build out employee onboarding, attendance monitoring, and reporting tools right here."
        upcomingItems={[
          'Employee Directory & Creation (Task 2)',
          'Account Activation & Password Resets (Task 2)',
          'Daily Attendance Overview (Task 3)',
          'Attendance Reports & Analytics (Task 4)',
        ]}
      />
    </ProtectedRoute>
  );
}
