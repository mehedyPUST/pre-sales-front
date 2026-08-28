'use client';
import { useEffect, useState } from 'react';
import api from '../../../lib/axios';
import { unwrapList, unwrapData } from '../../../lib/apiHelpers';
import DashboardLayout from '../../../components/DashboardLayout';
import toast from 'react-hot-toast';
import { FiCheck, FiX, FiRefreshCw } from 'react-icons/fi';

export default function BossUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending'); // pending | approved | all
  const [acting, setActing] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const params =
        filter === 'pending'
          ? 'pending=true&all=true'
          : filter === 'approved'
          ? 'pending=false'
          : 'all=true';
      const res = await api.get(`/auth/users?${params}`);
      setUsers(unwrapList(res));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filter]);

  const approve = async (id) => {
    setActing(id);
    try {
      await api.put(`/auth/users/${id}/approve`);
      toast.success('User approved');
      await load();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed');
    } finally {
      setActing(null);
    }
  };

  const reject = async (id) => {
    if (!confirm('Reject and deactivate this user?')) return;
    setActing(id);
    try {
      await api.put(`/auth/users/${id}/reject`);
      toast.success('User rejected');
      await load();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed');
    } finally {
      setActing(null);
    }
  };

  const roleBadge = {
    boss: 'bg-purple-100 text-purple-700',
    project_manager: 'bg-emerald-100 text-emerald-700',
    engineer: 'bg-slate-100 text-slate-700',
  };

  return (
    <DashboardLayout title="User Approvals">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            New accounts stay locked until you approve them.
          </p>
          <div className="flex gap-2">
            {[
              { id: 'pending', label: 'Pending' },
              { id: 'approved', label: 'Approved' },
              { id: 'all', label: 'All' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  filter === f.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {f.label}
              </button>
            ))}
            <button type="button" onClick={load} className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50">
              <FiRefreshCw size={14} />
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 bg-slate-50 border-b border-slate-100">
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-b border-slate-50 hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-medium text-slate-800">{u.name}</td>
                    <td className="px-4 py-3 text-slate-500">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${roleBadge[u.role] || 'bg-slate-100'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {u.isApproved ? (
                        <span className="text-xs font-semibold text-emerald-600">Approved</span>
                      ) : (
                        <span className="text-xs font-semibold text-orange-600">Pending</span>
                      )}
                      {!u.isActive && (
                        <span className="ml-2 text-xs font-semibold text-red-600">Inactive</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        {!u.isApproved && (
                          <button
                            type="button"
                            disabled={acting === u._id}
                            onClick={() => approve(u._id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            <FiCheck size={14} /> Approve
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={acting === u._id}
                          onClick={() => reject(u._id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          <FiX size={14} /> Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400">
                      {filter === 'pending' ? 'No pending accounts' : 'No users found'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
