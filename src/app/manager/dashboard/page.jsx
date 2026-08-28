'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../../../lib/axios';
import { unwrapList, unwrapData } from '../../../lib/apiHelpers';
import { useAuth } from '../../../hooks/useAuth';
import DashboardLayout from '../../../components/DashboardLayout';
import { STATUS_COLORS, CHART_PALETTE } from '../../../lib/constants';
import { FiPlus } from 'react-icons/fi';

export default function ManagerDashboard() {
  const { loading: authLoading } = useAuth();
  const [data, setData] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    (async () => {
      try {
        const [dash, proj] = await Promise.all([
          api.get('/dashboard/manager').catch(() => null),
          api.get('/projects?limit=10'),
        ]);
        setData(unwrapData(dash) || {});
        setProjects(unwrapList(proj));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [authLoading]);

  if (authLoading || loading) {
    return (
      <DashboardLayout title="Dashboard">
        <div className="flex justify-center h-64 items-center"><div className="spinner" /></div>
      </DashboardLayout>
    );
  }

  const summary = data?.summary || data?.stats || {};
  const statusDist = Array.isArray(data?.statusDistribution)
    ? data.statusDistribution
    : Array.isArray(data?.projectsByStatus)
    ? data.projectsByStatus
    : [];
  const progressDist = data?.progressDistribution || [];

  const stats = [
    { label: 'My Projects', value: summary.total ?? projects.length, color: 'text-slate-800', bg: 'bg-slate-50' },
    { label: 'Active', value: summary.active ?? 0, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Won', value: summary.won ?? 0, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Lost', value: summary.lost ?? 0, color: 'text-red-600', bg: 'bg-red-50' },
  ];

  return (
    <DashboardLayout title="Manager Dashboard">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 flex-1">
            {stats.map((s, i) => (
              <div
                key={s.label}
                className={`card ${s.bg} border-0`}
              >
                <p className="text-xs font-medium text-slate-500">{s.label}</p>
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>
          <Link href="/manager/projects/new" className="btn-primary shrink-0">
            <FiPlus size={18} /> New Project
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="card">
            <h2 className="section-title mb-4">Status Distribution</h2>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={statusDist} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={85}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {statusDist.map((_, i) => <Cell key={i} fill={CHART_PALETTE[i % CHART_PALETTE.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="card">
            <h2 className="section-title mb-4">Progress Buckets</h2>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={progressDist}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
                <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card overflow-x-auto p-0">
          <div className="flex items-center justify-between px-5 pt-5 pb-3">
            <h2 className="section-title">Recent Projects</h2>
            <Link href="/manager/projects" className="text-sm font-medium text-emerald-600 hover:text-emerald-700">View all →</Link>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-y border-slate-100 bg-slate-50/50">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Client</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Progress</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {(Array.isArray(projects) ? projects : []).slice(0, 8).map((p) => (
                <tr key={p._id} className="border-b border-slate-50 hover:bg-slate-50/80">
                  <td className="px-5 py-3.5 font-medium">{p.name}</td>
                  <td className="px-5 py-3.5 text-slate-500">{p.client}</td>
                  <td className="px-5 py-3.5">
                    <span className={`badge ${STATUS_COLORS[p.status] || 'bg-slate-100'}`}>{p.status}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="progress w-16"><div className="progress-bar" style={{ width: `${p.progress || 0}%` }} /></div>
                      <span className="text-xs font-semibold text-slate-500">{p.progress || 0}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <Link href={`/manager/projects/${p._id}`} className="text-emerald-600 font-medium hover:text-emerald-700 text-sm">Open</Link>
                  </td>
                </tr>
              ))}
              {(!projects || projects.length === 0) && (
                <tr><td colSpan={5} className="py-12 text-center text-slate-400">No projects. Create one!</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
