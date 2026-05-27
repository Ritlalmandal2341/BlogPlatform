'use client';

import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loginUser, registerUser, logoutUser, getMe } from '@/store/slices/authSlice';
import { showToast } from '@/components/ui/Toast';

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, loading } = useAppSelector((state) => state.auth);

  const login = useCallback(
    async (credentials: { email: string; password: string }) => {
      try {
        const result = await dispatch(loginUser(credentials)).unwrap();
        showToast('success', 'Welcome back!');
        return result;
      } catch (error) {
        showToast('error', error as string);
        throw error;
      }
    },
    [dispatch]
  );

  const register = useCallback(
    async (data: { name: string; email: string; username: string; password: string }) => {
      try {
        const result = await dispatch(registerUser(data)).unwrap();
        showToast('success', 'Account created successfully!');
        return result;
      } catch (error) {
        showToast('error', error as string);
        throw error;
      }
    },
    [dispatch]
  );

  const logout = useCallback(async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      showToast('success', 'Logged out successfully');
    } catch (error) {
      showToast('error', error as string);
    }
  }, [dispatch]);

  const fetchUser = useCallback(async () => {
    try {
      await dispatch(getMe()).unwrap();
    } catch {
      // Silently fail - user is not authenticated
    }
  }, [dispatch]);

  return {
    user,
    isAuthenticated,
    loading,
    login,
    register,
    logout,
    fetchUser,
  };
};
