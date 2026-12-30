'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { getDefaultRouteForUser, useAuth } from '@/context/AuthContext';

export default function HomePage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      router.replace(getDefaultRouteForUser(user));
    }
  }, [loading, user, router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-auth-mesh px-4">
      <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-600 via-sky-600 to-teal-500 text-white flex items-center justify-center font-bold text-sm shadow-lg shadow-blue-600/25 mb-4">
        LT
      </div>
      <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
      <p className="mt-3 text-sm font-medium text-slate-700">
        Loading LessTaxi HR...
      </p>
    </div>
  );
}
