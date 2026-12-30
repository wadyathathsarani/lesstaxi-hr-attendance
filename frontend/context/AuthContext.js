'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  changePasswordApi,
  clearStoredToken,
  getMeApi,
  getStoredToken,
  loginApi,
  logoutApi,
  setStoredToken,
} from '@/lib/api';

const AuthContext = createContext(null);

export function getDefaultRouteForUser(user) {
  if (!user) return '/login';
  if (user.mustChangePassword) return '/change-password';
  if (user.role === 'admin') return '/admin/dashboard';
  return '/employee/dashboard';
}

export function AuthProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const storedToken = getStoredToken();
    if (!storedToken) {
      setToken(null);
      setUser(null);
      setLoading(false);
      return null;
    }

    setToken(storedToken);

    try {
      const data = await getMeApi();
      setUser(data.user);
      return data.user;
    } catch {
      clearStoredToken();
      setToken(null);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (email, password) => {
    const data = await loginApi(email, password);
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    const data = await changePasswordApi(currentPassword, newPassword);
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } catch {
      // Clear local session even if server request fails
    } finally {
      clearStoredToken();
      setToken(null);
      setUser(null);
      router.replace('/login');
    }
  }, [router]);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(user && token),
    login,
    changePassword,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
