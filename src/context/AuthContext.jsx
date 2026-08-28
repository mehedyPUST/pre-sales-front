'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import api from '../lib/axios';
import { unwrapUser } from '../lib/apiHelpers';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const checkAuth = useCallback(async () => {
    try {
      const data = await api.get('/auth/me');
      const u = unwrapUser(data);
      if (u && (u._id || u.email)) {
        setUser(u);
      } else {
        setUser(null);
      }
    } catch (error) {
      setUser(null);
      if (typeof window !== 'undefined') {
        const status = error?.response?.status;
        if (status === 401 || status === 403) {
          localStorage.removeItem('token');
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = useCallback(
    async (email, password) => {
      try {
        const data = await api.post('/auth/login', { email, password });
        const u = data.user || unwrapUser(data);
        if (!u?.role) {
          toast.error('Login succeeded but user role is missing');
          throw new Error('Missing role');
        }
        setUser(u);
        if (typeof window !== 'undefined') {
          localStorage.setItem('token', data.token || '');
          window.__authRedirecting = false;
        }
        toast.success('Login successful!');

        const roleMap = {
          boss: '/boss/dashboard',
          project_manager: '/manager/dashboard',
          engineer: '/engineer/dashboard',
        };
        const dest = roleMap[u.role] || '/';
        router.replace(dest);

        return data;
      } catch (error) {
        toast.error(error?.response?.data?.message || 'Login failed');
        throw error;
      }
    },
    [router]
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
      setUser(null);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
      }
      toast.success('Logged out successfully');
      router.push('/auth/login');
    } catch (error) {
      toast.error('Logout failed');
      setUser(null);
      if (typeof window !== 'undefined') localStorage.removeItem('token');
      router.push('/auth/login');
    }
  }, [router]);

  const register = useCallback(
    async (userData) => {
      try {
        const data = await api.post('/auth/register', userData);
        if (typeof window !== 'undefined') {
          localStorage.setItem(
            'pendingApproval',
            JSON.stringify({
              email: userData.email,
              name: userData.name,
              at: new Date().toISOString(),
            })
          );
        }
        toast.success(data?.message || 'Account created. Waiting for admin approval.');
        router.push('/?pending=1');
        return data;
      } catch (error) {
        toast.error(error?.response?.data?.message || 'Registration failed');
        throw error;
      }
    },
    [router]
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      logout,
      register,
      refreshUser: checkAuth,
      isAuthenticated: !!user,
      isBoss: user?.role === 'boss',
      isManager: user?.role === 'project_manager',
      isEngineer: user?.role === 'engineer',
    }),
    [user, loading, login, logout, register, checkAuth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
