'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../../lib/axios';
import { unwrapList, unwrapData } from '../../../lib/apiHelpers';
import DashboardLayout from '../../../components/DashboardLayout';
import { SYSTEMS, PROJECT_STATUSES, STATUS_COLORS, PRIORITY_COLORS } from '../../../lib/constants';
import { format } from 'date-fns';
import { FiPlus, FiSearch, FiFilter } from 'react-icons/fi';

export default function ManagerProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [system, setSystem] = useState('');

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      if (system) params.set('system', system);
      params.set('limit', '50');
      const res = await api.get(`/projects?${params}`);
      setProjects(unwrapList(res));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProjects(); }, []);

  return (
    <DashboardLayout title="Projects">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <div className="flex flex-wrap gap-2 flex-1">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                className="input pl-9 w-48 md:w-64"
                placeholder="Search name / client..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchProjects()}
              />
            </div>
            <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All Status</option>
              {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select className="input w-auto" value={system} onChange={(e) => setSystem(e.target.value)}>
              <option value="">All Systems</option>
              {SYSTEMS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button type="button" className="btn-secondary" onClick={fetchProjects}>
              <FiFilter size={16} /> Filter
            </button>
          </div>
          <Link href="/manager/projects/new" className="btn-primary"><FiPlus size={18} /> New Project</Link>
        </div>

        <div
          className="card overflow-x-auto p-0"
        >
          {loading ? (
            <div className="flex justify-center py-16"><div className="spinner" /></div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 bg-slate-50/80 border-b border-slate-100">
                  <th className="px-4 py-3 font-medium">Ref / Name</th>
                  <th className="px-4 py-3 font-medium">Client</th>
                  <th className="px-4 py-3 font-medium">System</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Priority</th>
                  <th className="px-4 py-3 font-medium">Progress</th>
                  <th className="px-4 py-3 font-medium">Deadline</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p, i) => (
                  <tr
                    key={p._id}
                    className="border-b border-slate-50 hover:bg-emerald-50/40 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">{p.name}</div>
                      <div className="text-xs text-slate-400">{p.ref}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{p.client}</td>
                    <td className="px-4 py-3 text-slate-600">{p.system}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${STATUS_COLORS[p.status] || 'bg-slate-100'}`}>{p.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${PRIORITY_COLORS[p.priority] || ''}`}>{p.priority}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="progress w-14"><div className="progress-bar" style={{ width: `${p.progress || 0}%` }} /></div>
                        <span className="text-xs font-semibold text-slate-500">{p.progress || 0}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {p.submissionDeadline ? format(new Date(p.submissionDeadline), 'dd MMM yyyy') : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/manager/projects/${p._id}`} className="text-emerald-600 font-semibold hover:text-emerald-700">Open</Link>
                    </td>
                  </tr>
                ))}
                {projects.length === 0 && (
                  <tr><td colSpan={8} className="py-14 text-center text-slate-400">No projects found</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
