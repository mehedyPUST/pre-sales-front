// src/lib/axios.js
import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

const isAuthPage = () => {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname;
  return p.startsWith('/auth/') || p === '/';
};

api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || 'Something went wrong';

    if (status === 401) {
      if (!isAuthPage()) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token');
        }
        // Only redirect once; avoid toast spam on parallel /auth/me calls
        if (typeof window !== 'undefined' && !window.__authRedirecting) {
          window.__authRedirecting = true;
          toast.error('Session expired. Please login again.');
          window.location.href = '/auth/login';
        }
      }
      return Promise.reject(error);
    }

    // 403 on login (pending approval) is handled by the login form
    if (status === 403) {
      if (!isAuthPage()) {
        toast.error(message || 'You do not have permission');
      }
    } else if (status === 404) {
      // quiet — pages handle empty states
    } else if (status >= 500) {
      toast.error(message || 'Server error. Please try again later.');
    }

    return Promise.reject(error);
  }
);

export default api;
