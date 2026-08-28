'use client';
import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer,
} from 'recharts';
import api from '../../../lib/axios';
import { unwrapList, unwrapData } from '../../../lib/apiHelpers';
import { useAuth } from '../../../hooks/useAuth';
import DashboardLayout from '../../../components/DashboardLayout';
import StatsCards from './components/StatsCards';
import { STATUS_COLORS, CHART_PALETTE } from '../../../lib/constants';
import { format } from 'date-fns';

export default function BossDashboard() {
  const { loading: authLoading } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    (async () => {
      try {
        const result = await api.get('/dashboard/boss');
        setData(unwrapData(result));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [authLoading]);

  if (authLoading || loading) {
    return (
      <DashboardLayout title="Analytics">
        <div className="flex items-center justify-center h-64"><div className="spinner" /></div>
      </DashboardLayout>
    );
  }

  if (!data) {
    return (
      <DashboardLayout title="Analytics">
        <div className="card text-center py-12 text-slate-400">No data available yet</div>
      </DashboardLayout>
    );
  }

  const summary = data.summary || {};
  const recent = data.recentProjects || [];
  const taskStats = data.taskStats || [];
  const winLoss = data.winLossRatio || [];
  const systemStats = data.projectsBySystem || data.systemStats || [];
  const weekly = data.weeklyProgress || [];

  const metricCards = [
    { label: 'Win Rate', value: `${Number(summary.winRate || 0).toFixed(1)}%`, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Avg Progress', value: `${Number(summary.avgProgress || 0).toFixed(0)}%`, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Opportunity Value', value: `৳${Number(summary.totalValue || 0).toLocaleString()}`, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Active', value: summary.active ?? 0, color: 'text-slate-700', bg: 'bg-slate-50' },
  ];

  return (
    <DashboardLayout title="Boss Analytics">
      <div className="space-y-6">
        <StatsCards stats={summary} />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {metricCards.map((m, i) => (
            <div
              key={m.label}
              className={`card ${m.bg} border-0`}
            >
              <p className="text-xs font-medium text-slate-500 mb-1">{m.label}</p>
              <p className={`text-xl font-bold ${m.color}`}>{m.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="card">
            <h2 className="section-title mb-4">Project Progress</h2>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={recent.slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={55} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
                <Bar dataKey="progress" fill="#10b981" radius={[6, 6, 0, 0]} name="Progress %" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h2 className="section-title mb-4">Status Distribution</h2>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={taskStats.length ? taskStats : winLoss}
                  cx="50%" cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={90}
                  dataKey={taskStats.length ? 'count' : 'value'}
                  nameKey="name"
                >
                  {(taskStats.length ? taskStats : winLoss).map((_, i) => (
                    <Cell key={i} fill={CHART_PALETTE[i % CHART_PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h2 className="section-title mb-4">Win / Loss Ratio</h2>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={winLoss} cx="50%" cy="50%" labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={90} dataKey="value" nameKey="name">
                  {winLoss.map((entry, i) => (
                    <Cell key={i} fill={
                      entry.name === 'Won' ? '#10b981' :
                      entry.name === 'Lost' ? '#ef4444' : '#a855f7'
                    } />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h2 className="section-title mb-4">By System</h2>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={systemStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
                <Bar dataKey="value" fill="#a855f7" radius={[6, 6, 0, 0]} name="Projects" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {weekly.length > 0 && (
          <div className="card">
            <h2 className="section-title mb-4">Weekly Trend</h2>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
                <Line type="monotone" dataKey="completed" stroke="#f97316" strokeWidth={2.5} dot={{ r: 4, fill: '#f97316' }} name="Won count" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="card overflow-x-auto p-0">
          <div className="px-5 pt-5 pb-3">
            <h2 className="section-title">Recent Projects</h2>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-y border-slate-100 bg-slate-50/50">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Client</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Progress</th>
                <th className="px-5 py-3 font-medium">Deadline</th>
              </tr>
            </thead>
            <tbody>
              {recent.slice(0, 10).map((p) => (
                <tr key={p._id || p.ref} className="border-b border-slate-50 hover:bg-slate-50/80 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-slate-800">{p.name}</td>
                  <td className="px-5 py-3.5 text-slate-500">{p.client}</td>
                  <td className="px-5 py-3.5">
                    <span className={`badge ${STATUS_COLORS[p.status] || 'bg-slate-100 text-slate-600'}`}>{p.status}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5 min-w-[100px]">
                      <div className="progress flex-1"><div className="progress-bar" style={{ width: `${p.progress || 0}%` }} /></div>
                      <span className="text-xs font-semibold text-slate-500 w-8">{p.progress || 0}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap">
                    {p.submissionDeadline ? format(new Date(p.submissionDeadline), 'dd MMM yyyy') : '—'}
                  </td>
                </tr>
              ))}
              {recent.length === 0 && (
                <tr><td colSpan={5} className="py-12 text-center text-slate-400">No projects yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
