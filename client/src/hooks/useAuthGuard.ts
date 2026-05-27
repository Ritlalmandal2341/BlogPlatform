'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/store/hooks';

/**
 * Redirects to /login if the user is not authenticated.
 * Optionally restricts to a specific role (e.g. 'admin').
 */
export const useAuthGuard = (requiredRole?: 'admin' | 'user') => {
  const router = useRouter();
  const { user, isAuthenticated, loading } = useAppSelector((s) => s.auth);

  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }

    if (requiredRole && user?.role !== requiredRole) {
      router.replace('/');
    }
  }, [isAuthenticated, loading, user, requiredRole, router]);

  return { user, isAuthenticated, loading };
};
