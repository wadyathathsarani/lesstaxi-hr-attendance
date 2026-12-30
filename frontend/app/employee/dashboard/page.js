'use client';

import ProtectedRoute from '@/components/ProtectedRoute';
import DashboardShell from '@/components/DashboardShell';

export default function EmployeeDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['employee']}>
      <DashboardShell
        title="Employee Dashboard"
        subtitle="Track your daily attendance, check in and out seamlessly, and review your work hour history."
        roleLabel="Employee"
        placeholderTitle="Employee Workspace Ready"
        placeholderDescription="Your session is authenticated and protected. Upcoming tasks will enable daily check-in/check-out actions, live shift duration tracking, and personal attendance history here."
        upcomingItems={[
          'Daily Check-In & Check-Out (Task 3)',
          'Live Shift Timer & Status (Task 3)',
          'Personal Attendance History (Task 3)',
          'Monthly Work Summary (Task 4)',
        ]}
      />
    </ProtectedRoute>
  );
}
