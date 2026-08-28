'use client';
import Link from 'next/link';
import { useAuth } from '../../hooks/useAuth';

export default function UnauthorizedPage() {
  const { user } = useAuth();
  const home =
    user?.role === 'boss'
      ? '/boss/dashboard'
      : user?.role === 'project_manager'
      ? '/manager/dashboard'
      : user?.role === 'engineer'
      ? '/engineer/dashboard'
      : '/auth/login';

  return (
    <div className="min-h-screen flex items-center justify-center gradient-mesh p-4">
      <div className="text-center max-w-md card">
        <div className="text-6xl font-bold text-red-500 mb-2">403</div>
        <h1 className="text-xl font-bold text-slate-800 mb-2">Access Denied</h1>
        <p className="text-slate-500 mb-6 text-sm">You do not have permission to view this page.</p>
        <Link href={home} className="btn-primary">
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}
