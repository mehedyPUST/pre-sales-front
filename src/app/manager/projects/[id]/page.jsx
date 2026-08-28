'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '../../../../lib/axios';
import { unwrapList, unwrapData } from '../../../../lib/apiHelpers';
import DashboardLayout from '../../../../components/DashboardLayout';
import { STATUS_COLORS, PRIORITY_COLORS } from '../../../../lib/constants';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  FiCheck, FiRefreshCw, FiAward, FiXCircle, FiBell, FiUserPlus, FiSlash
} from 'react-icons/fi';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [project, setProject] = useState(null);
  const [engineers, setEngineers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewComment, setReviewComment] = useState('');
  const [lossReason, setLossReason] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('general');
  const [reassignIds, setReassignIds] = useState([]);
  const [actionLoading, setActionLoading] = useState(false);

  const load = async () => {
    try {
      const res = await api.get(`/projects/${id}`);
      const data = unwrapData(res);
      setProject(data);
      const engIds = (data?.assignedEngineers || []).map((e) =>
        typeof e === 'object' ? e._id || e.toString() : e.toString()
      );
      setReassignIds(engIds);
    } catch {
      toast.error('Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  const loadEngineers = async () => {
    try {
      const res = await api.get('/auth/users?role=engineer');
      setEngineers(unwrapList(res));
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    if (id) {
      load();
      loadEngineers();
    }
  }, [id]);

  const doReview = async (type) => {
    setActionLoading(true);
    try {
      if (type === 'review') {
        if (!reviewComment.trim()) {
          toast.error('Please enter a review comment');
          return;
        }
        await api.put(`/projects/${id}/review`, {
          comment: reviewComment,
          requiresResubmission: true,
        });
        toast.success('Revision / re-submit requested');
      } else if (type === 'win') {
        await api.put(`/projects/${id}/win`, { comment: reviewComment });
        toast.success('Marked as Won');
      } else if (type === 'lost') {
        await api.put(`/projects/${id}/lost`, {
          reason: lossReason || reviewComment,
        });
        toast.success('Marked as Lost');
      }
      setReviewComment('');
      setLossReason('');
      await load();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const doCancel = async () => {
    if (!window.confirm('Cancel this project? Engineers will no longer work on it.')) return;
    setActionLoading(true);
    try {
      await api.put(`/projects/${id}/cancel`, { reason: cancelReason });
      toast.success('Project cancelled');
      setCancelReason('');
      await load();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Cancel failed');
    } finally {
      setActionLoading(false);
    }
  };

  const doAlert = async () => {
    if (!alertMessage.trim()) {
      toast.error('Enter an alert message');
      return;
    }
    setActionLoading(true);
    try {
      await api.post(`/projects/${id}/alert`, { message: alertMessage, type: alertType });
      toast.success('Alert sent to assigned engineers');
      setAlertMessage('');
      await load();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Alert failed');
    } finally {
      setActionLoading(false);
    }
  };

  const doReassign = async () => {
    if (!reassignIds.length) {
      toast.error('Select at least one engineer');
      return;
    }
    setActionLoading(true);
    try {
      // Keep step names; redistribute assignedEngineer across selected engineers
      const steps = (project.steps || []).map((s, i) => ({
        ...s,
        assignedEngineer: reassignIds[i % reassignIds.length],
        assignedTo: reassignIds[i % reassignIds.length],
      }));
      await api.put(`/projects/${id}/reassign`, {
        assignedEngineers: reassignIds,
        steps,
      });
      toast.success('Engineers reassigned');
      await load();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Reassign failed');
    } finally {
      setActionLoading(false);
    }
  };

  const toggleEngineer = (engId) => {
    const idStr = engId.toString();
    setReassignIds((prev) =>
      prev.includes(idStr) ? prev.filter((x) => x !== idStr) : [...prev, idStr]
    );
  };

  if (loading) {
    return (
      <DashboardLayout title="Project">
        <div className="flex justify-center h-64 items-center">
          <div className="spinner" />
        </div>
      </DashboardLayout>
    );
  }

  if (!project) {
    return (
      <DashboardLayout title="Project">
        <div className="card text-center py-12 text-slate-400">Project not found</div>
      </DashboardLayout>
    );
  }

  const isClosed = ['Won', 'Lost', 'Cancelled'].includes(project.status);

  return (
    <DashboardLayout title={project.name}>
      <div className="space-y-5 max-w-4xl">
        <div className="card">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-400 tracking-wide">{project.ref}</p>
              <h1 className="text-xl font-bold text-slate-800 mt-0.5">{project.name}</h1>
              <p className="text-slate-500 mt-1">
                {project.client} · {project.system}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className={`badge ${STATUS_COLORS[project.status]}`}>{project.status}</span>
              <span className={`badge ${PRIORITY_COLORS[project.priority]}`}>{project.priority}</span>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-emerald-50 rounded-xl p-3">
              <p className="text-xs text-emerald-700 font-medium">Progress</p>
              <p className="text-lg font-bold text-emerald-800">{project.progress || 0}%</p>
            </div>
            <div className="bg-orange-50 rounded-xl p-3">
              <p className="text-xs text-orange-700 font-medium">Deadline</p>
              <p className="text-sm font-semibold text-orange-800">
                {project.submissionDeadline
                  ? format(new Date(project.submissionDeadline), 'dd MMM yyyy')
                  : '—'}
              </p>
            </div>
            <div className="bg-purple-50 rounded-xl p-3">
              <p className="text-xs text-purple-700 font-medium">Value</p>
              <p className="text-sm font-semibold text-purple-800">
                ৳{Number(project.opportunityValue || 0).toLocaleString()}
              </p>
            </div>
            <div className="bg-slate-50 rounded-xl p-3">
              <p className="text-xs text-slate-500 font-medium">Steps</p>
              <p className="text-sm font-semibold text-slate-700">
                {(project.steps || []).filter((s) => s.isCompleted).length} /{' '}
                {(project.steps || []).length}
              </p>
            </div>
          </div>
          {project.remarks && (
            <p className="mt-4 text-sm text-slate-500 border-t border-slate-100 pt-3">
              {project.remarks}
            </p>
          )}
          {project.cancelReason && (
            <p className="mt-2 text-sm text-red-600">Cancel reason: {project.cancelReason}</p>
          )}
        </div>

        <div className="card">
          <h2 className="section-title mb-4">Steps</h2>
          <div className="space-y-2.5">
            {(project.steps || []).map((step, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-3 p-3.5 rounded-xl border ${
                  step.isCompleted
                    ? 'bg-emerald-50/70 border-emerald-100'
                    : 'bg-slate-50/70 border-slate-100'
                }`}
              >
                <div
                  className={`mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                    step.isCompleted ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {step.isCompleted ? <FiCheck size={14} /> : idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={`font-medium ${
                      step.isCompleted ? 'line-through text-slate-400' : 'text-slate-800'
                    }`}
                  >
                    {step.name}
                  </p>
                  {step.remarks && (
                    <p className="text-xs text-slate-500 mt-0.5">{step.remarks}</p>
                  )}
                  {step.completedAt && (
                    <p className="text-xs text-emerald-600 mt-0.5">
                      Done {format(new Date(step.completedAt), 'dd MMM yyyy HH:mm')}
                    </p>
                  )}
                </div>
              </div>
            ))}
            {(!project.steps || project.steps.length === 0) && (
              <p className="text-slate-400 text-sm py-4 text-center">No steps defined</p>
            )}
          </div>
        </div>

        {(project.progressUpdates || []).length > 0 && (
          <div className="card">
            <h2 className="section-title mb-3">Engineer updates</h2>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {[...project.progressUpdates].reverse().map((u, i) => (
                <div key={i} className="text-sm border-l-2 border-emerald-300 pl-3 py-1.5">
                  <p className="text-slate-800">{u.message}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {u.createdByName ? `${u.createdByName} · ` : ''}
                    {u.createdAt ? format(new Date(u.createdAt), 'dd MMM yyyy HH:mm') : ''}
                    {u.status ? ` · ${u.status}` : ''}
                    {u.progress != null ? ` · ${u.progress}%` : ''}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {(project.reviewComments || []).length > 0 && (
          <div className="card">
            <h2 className="section-title mb-3">Review History</h2>
            <div className="space-y-2">
              {project.reviewComments.map((r, i) => (
                <div key={i} className="text-sm border-l-2 border-purple-300 pl-3 py-1.5">
                  <p className="text-slate-700">{r.comment || r.reason || JSON.stringify(r)}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {r.createdAt || r.reviewedAt
                      ? format(new Date(r.createdAt || r.reviewedAt), 'dd MMM yyyy HH:mm')
                      : ''}
                    {r.requiresResubmission ? ' · Re-submit requested' : ''}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {(project.alerts || []).length > 0 && (
          <div className="card">
            <h2 className="section-title mb-3">Alerts</h2>
            <div className="space-y-2">
              {[...project.alerts].reverse().map((a, i) => (
                <div key={i} className="text-sm border-l-2 border-orange-300 pl-3 py-1.5">
                  <p className="text-slate-700">{a.message}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {a.createdAt ? format(new Date(a.createdAt), 'dd MMM yyyy HH:mm') : ''}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {!isClosed && (
          <>
            <div className="card space-y-4">
              <h2 className="section-title">Review / Outcome</h2>
              <textarea
                className="input"
                placeholder="Review comment..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
              />
              <input
                className="input"
                placeholder="Loss reason (if marking Lost)"
                value={lossReason}
                onChange={(e) => setLossReason(e.target.value)}
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={actionLoading}
                  onClick={() => doReview('review')}
                >
                  <FiRefreshCw size={16} /> Request Revision / Re-submit
                </button>
                <button
                  type="button"
                  className="btn-success"
                  disabled={actionLoading}
                  onClick={() => doReview('win')}
                >
                  <FiAward size={16} /> Mark Won
                </button>
                <button
                  type="button"
                  className="btn-danger"
                  disabled={actionLoading}
                  onClick={() => doReview('lost')}
                >
                  <FiXCircle size={16} /> Mark Lost
                </button>
              </div>
            </div>

            <div className="card space-y-4">
              <h2 className="section-title flex items-center gap-2">
                <FiBell size={18} /> Alert Engineers
              </h2>
              <select
                className="input"
                value={alertType}
                onChange={(e) => setAlertType(e.target.value)}
              >
                <option value="general">General</option>
                <option value="deadline">Deadline reminder</option>
                <option value="priority">Priority / urgency</option>
                <option value="review">Review note</option>
              </select>
              <textarea
                className="input"
                placeholder="Message goes to assigned engineers only"
                value={alertMessage}
                onChange={(e) => setAlertMessage(e.target.value)}
              />
              <button
                type="button"
                className="btn-secondary"
                disabled={actionLoading}
                onClick={doAlert}
              >
                <FiBell size={16} /> Send Alert
              </button>
            </div>

            <div className="card space-y-4">
              <h2 className="section-title flex items-center gap-2">
                <FiUserPlus size={18} /> Reassign Engineers
              </h2>
              <p className="text-sm text-slate-500">
                Select available engineers. One engineer can have multiple steps/tasks.
              </p>
              <div className="flex flex-wrap gap-2">
                {engineers.map((eng) => {
                  const eid = (eng._id || eng.id || '').toString();
                  const selected = reassignIds.includes(eid);
                  return (
                    <button
                      key={eid}
                      type="button"
                      onClick={() => toggleEngineer(eid)}
                      className={`px-3 py-1.5 rounded-lg text-sm border transition ${
                        selected
                          ? 'bg-emerald-100 border-emerald-300 text-emerald-800'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      {eng.name || eng.email}
                    </button>
                  );
                })}
                {engineers.length === 0 && (
                  <p className="text-sm text-slate-400">No engineers found</p>
                )}
              </div>
              <button
                type="button"
                className="btn-secondary"
                disabled={actionLoading}
                onClick={doReassign}
              >
                <FiUserPlus size={16} /> Save Reassignment
              </button>
            </div>

            <div className="card space-y-4">
              <h2 className="section-title flex items-center gap-2 text-red-700">
                <FiSlash size={18} /> Cancel Project
              </h2>
              <input
                className="input"
                placeholder="Cancel reason (optional)"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
              />
              <button
                type="button"
                className="btn-danger"
                disabled={actionLoading}
                onClick={doCancel}
              >
                <FiSlash size={16} /> Cancel Project
              </button>
            </div>
          </>
        )}

        <button
          type="button"
          className="btn-ghost"
          onClick={() => router.push('/manager/projects')}
        >
          ← Back to list
        </button>
      </div>
    </DashboardLayout>
  );
}
