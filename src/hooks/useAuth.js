// src/hooks/useAuth.js
import { useEffect, useState } from 'react';
import api from '../lib/axios';
import { unwrapUser } from '../lib/apiHelpers';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export const useAuth = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const data = await api.get('/auth/me');
                const u = unwrapUser(data);
                if (u && (u._id || u.email)) {
                    setUser(u);
                }
            } catch (error) {
                setUser(null);
                // Stale token / API down — clear so dashboard doesn't spin forever
                if (typeof window !== 'undefined') {
                    const status = error?.response?.status;
                    if (status === 401 || status === 403) {
                        localStorage.removeItem('token');
                    }
                }
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, []);

    const login = async (email, password) => {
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
    };

    const logout = async () => {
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
    };

    const register = async (userData) => {
        try {
            const data = await api.post('/auth/register', userData);
            // Account needs admin approval — do not log in yet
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
    };

    return {
        user,
        loading,
        login,
        logout,
        register,
        isAuthenticated: !!user,
        isBoss: user?.role === 'boss',
        isManager: user?.role === 'project_manager',
        isEngineer: user?.role === 'engineer'
    };
};