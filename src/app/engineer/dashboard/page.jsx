'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../../lib/axios';
import { unwrapList, unwrapData } from '../../../lib/apiHelpers';
import DashboardLayout from '../../../components/DashboardLayout';
import { STATUS_COLORS } from '../../../lib/constants';
import { format } from 'date-fns';
import { FiBell, FiAlertCircle, FiRefreshCw, FiUserPlus, FiSlash } from 'react-icons/fi';

const ALERT_STYLES = {
  general: { border: 'border-orange-300', bg: 'bg-orange-50/60', icon: FiBell, label: 'Alert' },
  deadline: { border: 'border-red-300', bg: 'bg-red-50/60', icon: FiAlertCircle, label: 'Deadline' },
  review: { border: 'border-purple-300', bg: 'bg-purple-50/60', icon: FiRefreshCw, label: 'Re-submit' },
  reassign: { border: 'border-emerald-300', bg: 'bg-emerald-50/60', icon: FiUserPlus, label: 'Assignment' },
  cancel: { border: 'border-slate-400', bg: 'bg-slate-100', icon: FiSlash, label: 'Cancelled' },
  priority: { border: 'border-orange-400', bg: 'bg-orange-50/80', icon: FiAlertCircle, label: 'Priority' },
};

export default function EngineerDashboard() {
  const [projects, setProjects] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        // Prefer engineer dashboard endpoint (includes alerts)
        try {
          const dash = unwrapData(await api.get('/dashboard/engineer'));
          if (dash?.assignedProjects) {
            setProjects(dash.assignedProjects || []);
            setAlerts(dash.alerts || []);
            return;
          }
        } catch {
          /* fallback below */
        }
        const res = await api.get('/projects?limit=50');
        setProjects(unwrapList(res));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const openSteps = projects.reduce(
    (acc, p) => acc + (p.steps || []).filter((s) => !s.isCompleted).length,
    0
  );
  const doneSteps = projects.reduce(
    (acc, p) => acc + (p.steps || []).filter((s) => s.isCompleted).length,
    0
  );

  const stats = [
    { label: 'Assigned', value: projects.length, bg: 'bg-slate-50', color: 'text-slate-800' },
    { label: 'Open Steps', value: openSteps, bg: 'bg-orange-50', color: 'text-orange-600' },
    { label: 'Completed', value: doneSteps, bg: 'bg-emerald-50', color: 'text-emerald-600' },
    {
      label: 'In Progress',
      value: projects.filter((p) => p.status === 'In Progress').length,
      bg: 'bg-purple-50',
      color: 'text-purple-600',
    },
  ];

  return (
    <DashboardLayout title="My Projects">
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {stats.map((s) => (
            <div key={s.label} className={`card ${s.bg} border-0`}>
              <p className="text-xs font-medium text-slate-500">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {alerts.length > 0 && (
          <div className="card space-y-3">
            <h2 className="section-title flex items-center gap-2">
              <FiBell size={18} className="text-orange-600" />
              Alerts for you
            </h2>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {alerts.map((a, i) => {
                const style = ALERT_STYLES[a.type] || ALERT_STYLES.general;
                const Icon = style.icon;
                return (
                  <div
                    key={i}
                    className={`flex gap-3 p-3 rounded-xl border ${style.border} ${style.bg}`}
                  >
                    <Icon className="shrink-0 mt-0.5 text-slate-600" size={16} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                          {style.label}
                        </span>
                        {a.projectName && (
                          <Link
                            href={`/engineer/projects/${a.projectId}`}
                            className="text-xs font-semibold text-emerald-700 hover:underline truncate"
                          >
                            {a.projectName}
                          </Link>
                        )}
                      </div>
                      <p className="text-sm text-slate-800 mt-0.5">{a.message}</p>
                      {a.createdAt && (
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {format(new Date(a.createdAt), 'dd MMM yyyy HH:mm')}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="card overflow-x-auto p-0">
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="spinner" />
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 bg-slate-50/80 border-b border-slate-100">
                  <th className="px-5 py-3 font-medium">Project</th>
                  <th className="px-5 py-3 font-medium">Client</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Progress</th>
                  <th className="px-5 py-3 font-medium">Deadline</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p._id} className="border-b border-slate-50 hover:bg-emerald-50/30">
                    <td className="px-5 py-3.5 font-medium text-slate-800">
                      <div>{p.name}</div>
                      <div className="text-xs text-slate-400">{p.ref}</div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">{p.client}</td>
                    <td className="px-5 py-3.5">
                      <span className={`badge ${STATUS_COLORS[p.status] || 'bg-slate-100'}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="progress w-20">
                          <div
                            className="progress-bar"
                            style={{ width: `${p.progress || 0}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-600">
                          {p.progress || 0}%
                        </span>
                      </div>
                      {(p.steps || []).length > 0 && (
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {(p.steps || []).filter((s) => s.isCompleted).length}/
                          {(p.steps || []).length} steps
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">
                      {p.submissionDeadline
                        ? format(new Date(p.submissionDeadline), 'dd MMM yyyy')
                        : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/engineer/projects/${p._id}`}
                        className="inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 transition-colors"
                      >
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
                {projects.length === 0 && !loading && (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                      No projects assigned to you yet. Ask your project manager to assign steps.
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
