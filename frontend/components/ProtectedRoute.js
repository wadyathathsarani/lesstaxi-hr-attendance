'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { getDefaultRouteForUser, useAuth } from '@/context/AuthContext';

export default function ProtectedRoute({
  children,
  allowedRoles,
  allowMustChangePassword = false,
}) {
  const router = useRouter();
  const { user, loading, isAuthenticated } = useAuth();

  const shouldRedirectToLogin = !loading && !isAuthenticated;
  const shouldForcePasswordChange =
    !loading &&
    isAuthenticated &&
    user?.mustChangePassword &&
    !allowMustChangePassword;
  const isRoleUnauthorized =
    !loading &&
    isAuthenticated &&
    !shouldForcePasswordChange &&
    Array.isArray(allowedRoles) &&
    allowedRoles.length > 0 &&
    !allowedRoles.includes(user?.role);

  useEffect(() => {
    if (shouldRedirectToLogin) {
      router.replace('/login');
      return;
    }

    if (shouldForcePasswordChange) {
      router.replace('/change-password');
      return;
    }

    if (isRoleUnauthorized) {
      router.replace(getDefaultRouteForUser(user));
    }
  }, [
    shouldRedirectToLogin,
    shouldForcePasswordChange,
    isRoleUnauthorized,
    user,
    router,
  ]);

  if (
    loading ||
    shouldRedirectToLogin ||
    shouldForcePasswordChange ||
    isRoleUnauthorized
  ) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-auth-mesh px-4">
        <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
        <p className="mt-3 text-sm font-medium text-slate-700">
          Verifying your session...
        </p>
      </div>
    );
  }

  return children;
}
