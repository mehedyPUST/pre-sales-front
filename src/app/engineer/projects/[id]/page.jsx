'use client';
import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '../../../../lib/axios';
import { useAuth } from '../../../../hooks/useAuth';
import { unwrapData } from '../../../../lib/apiHelpers';
import DashboardLayout from '../../../../components/DashboardLayout';
import { STATUS_COLORS } from '../../../../lib/constants';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  FiCheck,
  FiPlay,
  FiSend,
  FiClock,
  FiAlertTriangle,
  FiMessageSquare,
  FiChevronRight,
  FiList,
  FiActivity,
  FiRefreshCw,
} from 'react-icons/fi';

const ENGINEER_STATUSES = [
  'In Progress',
  'Waiting for Information',
  'Under Review',
  'Submitted',
];

export default function EngineerProjectPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [remarks, setRemarks] = useState({});
  const [saving, setSaving] = useState(null);
  const [starting, setStarting] = useState(false);
  const [updateMsg, setUpdateMsg] = useState('');
  const [updateStatus, setUpdateStatus] = useState('');
  const [posting, setPosting] = useState(false);

  const load = async () => {
    try {
      const res = await api.get(`/projects/${id}`);
      setProject(unwrapData(res));
    } catch {
      toast.error('Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) load();
  }, [id]);

  const isClosed = project && ['Won', 'Lost', 'Cancelled'].includes(project.status);
  const canStart = project && project.status === 'Not Started' && !isClosed;

  const steps = project?.steps || [];
  const completedCount = steps.filter((s) => s.isCompleted).length;
  const stepProgress =
    steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : project?.progress || 0;

  const myId = user?._id?.toString?.() || user?._id;

  const myAlerts = useMemo(() => {
    if (!project) return [];
    return (project.alerts || []).filter((a) => {
      const targets = (a.targetEngineers || []).map((x) => x?.toString?.() || x);
      return targets.length === 0 || (myId && targets.includes(myId));
    });
  }, [project, myId]);

  const resubmitComments = useMemo(() => {
    if (!project) return [];
    return (project.reviewComments || [])
      .filter((r) => r.requiresResubmission)
      .slice()
      .reverse()
      .slice(0, 5);
  }, [project]);

  const startProject = async () => {
    setStarting(true);
    try {
      await api.put(`/projects/${id}/start`);
      toast.success('Project started — you can now work through the steps');
      await load();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Could not start project');
    } finally {
      setStarting(false);
    }
  };

  const toggleStep = async (stepIndex, isCompleted) => {
    if (isClosed) return;
    if (project.status === 'Not Started') {
      toast.error('Start the project first');
      return;
    }
    setSaving(stepIndex);
    try {
      await api.put(`/projects/${id}/steps`, {
        stepIndex,
        isCompleted: !isCompleted,
        remarks: remarks[stepIndex] || '',
      });
      toast.success(
        isCompleted ? 'Step reopened — progress updated' : 'Step completed — progress & log updated'
      );
      setRemarks((r) => {
        const next = { ...r };
        delete next[stepIndex];
        return next;
      });
      await load();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Update failed');
    } finally {
      setSaving(null);
    }
  };

  const postUpdate = async (e) => {
    e.preventDefault();
    if (!updateMsg.trim()) {
      toast.error('Write a short update message');
      return;
    }
    if (project.status === 'Not Started') {
      toast.error('Start the project first');
      return;
    }
    setPosting(true);
    try {
      // Progress is driven by steps when steps exist — do not send manual %
      await api.post(`/projects/${id}/progress-update`, {
        message: updateMsg.trim(),
        status: updateStatus || undefined,
      });
      toast.success('Status note posted');
      setUpdateMsg('');
      setUpdateStatus('');
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to post update');
    } finally {
      setPosting(false);
    }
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
        <div className="card text-center py-12 text-slate-400">
          Not found or not assigned to you
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={project.name}>
      <div className="max-w-3xl mx-auto space-y-5">
        {/* Header */}
        <div className="card">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-400 tracking-wide">{project.ref}</p>
              <h1 className="text-xl font-bold text-slate-900 mt-0.5 truncate">{project.name}</h1>
              <p className="text-sm text-slate-500 mt-0.5">{project.client}</p>
              {project.system && (
                <span className="inline-block mt-2 text-xs font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                  {project.system}
                </span>
              )}
            </div>
            <span className={`badge shrink-0 ${STATUS_COLORS[project.status] || 'bg-slate-100'}`}>
              {project.status}
            </span>
          </div>

          {/* Progress driven by steps */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-sm mb-1.5">
              <span className="font-medium text-slate-600">
                {steps.length > 0
                  ? `${completedCount} of ${steps.length} steps complete`
                  : 'Overall progress'}
              </span>
              <span className="font-bold text-brand-600">{stepProgress}%</span>
            </div>
            <div className="progress h-2.5">
              <div className="progress-bar" style={{ width: `${stepProgress}%` }} />
            </div>
            {steps.length > 0 && (
              <p className="text-xs text-slate-400 mt-1.5">
                Progress is calculated from completed steps
              </p>
            )}
          </div>

          {project.submissionDeadline && (
            <div className="mt-3 flex items-center gap-1.5 text-sm text-orange-600">
              <FiClock size={14} />
              Deadline {format(new Date(project.submissionDeadline), 'dd MMM yyyy')}
            </div>
          )}

          {canStart && (
            <div className="mt-5 p-4 rounded-xl bg-brand-50 border border-brand-200">
              <p className="text-sm text-brand-800 font-medium mb-3">
                This project has not been started yet. Start it to begin working on steps and posting updates.
              </p>
              <button
                type="button"
                className="btn-primary"
                disabled={starting}
                onClick={startProject}
              >
                <FiPlay size={16} /> {starting ? 'Starting…' : 'Start Project'}
              </button>
            </div>
          )}
        </div>

        {/* Alerts */}
        {myAlerts.length > 0 && (
          <div className="card border-orange-200 bg-orange-50/40">
            <h2 className="section-title mb-3 flex items-center gap-2 text-orange-900">
              <FiAlertTriangle size={16} /> Alerts for you
            </h2>
            <div className="space-y-2">
              {[...myAlerts].reverse().map((a, i) => (
                <div key={i} className="text-sm border-l-2 border-orange-400 pl-3 py-1.5">
                  {a.type && (
                    <span className="text-[10px] font-bold uppercase text-orange-700/80 tracking-wide">
                      {a.type}
                    </span>
                  )}
                  <p className="text-slate-800">{a.message}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {a.createdAt ? format(new Date(a.createdAt), 'dd MMM yyyy HH:mm') : ''}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Re-submit required */}
        {resubmitComments.length > 0 && (
          <div className="card border-purple-200 bg-purple-50/40">
            <h2 className="section-title mb-2 flex items-center gap-2 text-purple-900">
              <FiRefreshCw size={16} /> Review / re-submit required
            </h2>
            {resubmitComments.map((r, i) => (
              <p key={i} className="text-sm text-slate-700 mb-1.5 leading-relaxed">
                {r.comment}
              </p>
            ))}
          </div>
        )}

        {/* Workflow: Steps first (primary) */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title flex items-center gap-2">
              <FiList size={18} className="text-brand-600" />
              Your steps
            </h2>
            {steps.length > 0 && (
              <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                {completedCount}/{steps.length}
              </span>
            )}
          </div>

          {project.status === 'Not Started' && steps.length > 0 && (
            <p className="text-sm text-slate-500 mb-4 p-3 rounded-xl bg-slate-50 border border-slate-100">
              Start the project above, then complete steps in order. Each completion updates progress and is logged automatically.
            </p>
          )}

          <div className="space-y-3">
            {steps.map((step, idx) => {
              const isDone = step.isCompleted;
              const isNext =
                !isDone &&
                steps.slice(0, idx).every((s) => s.isCompleted) &&
                project.status !== 'Not Started' &&
                !isClosed;

              return (
                <div
                  key={idx}
                  className={`rounded-2xl border transition-all ${
                    isDone
                      ? 'border-brand-200 bg-brand-50/50'
                      : isNext
                        ? 'border-brand-300 bg-white shadow-sm ring-1 ring-brand-100'
                        : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="p-4 flex items-start gap-3">
                    <button
                      type="button"
                      disabled={saving === idx || isClosed || project.status === 'Not Started'}
                      onClick={() => toggleStep(idx, isDone)}
                      title={
                        project.status === 'Not Started'
                          ? 'Start project first'
                          : isDone
                            ? 'Reopen step'
                            : 'Mark complete'
                      }
                      className={`mt-0.5 w-9 h-9 rounded-xl flex items-center justify-center border-2 shrink-0 transition-all ${
                        isDone
                          ? 'bg-brand-500 border-brand-500 text-white shadow-md shadow-brand-500/25'
                          : isNext
                            ? 'border-brand-400 hover:bg-brand-50 text-brand-600'
                            : 'border-slate-300 hover:border-brand-400 hover:bg-brand-50'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {isDone ? (
                        <FiCheck size={18} strokeWidth={2.5} />
                      ) : (
                        <span className="text-xs font-bold text-slate-400">{idx + 1}</span>
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={`font-semibold ${
                            isDone ? 'line-through text-slate-400' : 'text-slate-800'
                          }`}
                        >
                          {step.name || `Step ${idx + 1}`}
                        </p>
                        {isNext && (
                          <span className="text-[10px] font-bold uppercase tracking-wide text-brand-700 bg-brand-100 px-1.5 py-0.5 rounded">
                            Next
                          </span>
                        )}
                      </div>

                      {step.deadline && (
                        <p className="text-xs text-orange-600 mt-1 flex items-center gap-1">
                          <FiClock size={12} />
                          Due {format(new Date(step.deadline), 'dd MMM yyyy')}
                        </p>
                      )}

                      {isDone && step.completedAt && (
                        <p className="text-xs text-brand-600 mt-1">
                          Done {format(new Date(step.completedAt), 'dd MMM yyyy HH:mm')}
                        </p>
                      )}

                      {!isDone && !isClosed && project.status !== 'Not Started' && (
                        <input
                          className="input mt-2.5 text-sm"
                          placeholder="Optional note when marking done…"
                          value={remarks[idx] || ''}
                          onChange={(e) =>
                            setRemarks((r) => ({ ...r, [idx]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              toggleStep(idx, false);
                            }
                          }}
                        />
                      )}

                      {isDone && step.remarks && (
                        <p className="text-xs text-slate-500 mt-1.5 italic">
                          Note: {step.remarks}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {steps.length === 0 && (
              <div className="text-center py-8 text-slate-400 text-sm">
                <FiList className="mx-auto mb-2 opacity-40" size={28} />
                No steps assigned on this project yet
              </div>
            )}
          </div>

          {steps.length > 0 && completedCount === steps.length && !isClosed && (
            <div className="mt-4 p-3 rounded-xl bg-brand-50 border border-brand-200 text-sm text-brand-800 font-medium flex items-center gap-2">
              <FiCheck size={16} />
              All steps complete — project status set to Submitted
            </div>
          )}
        </div>

        {/* Status / work notes (secondary — does not override step progress) */}
        {!isClosed && project.status !== 'Not Started' && (
          <form onSubmit={postUpdate} className="card space-y-3">
            <h2 className="section-title flex items-center gap-2">
              <FiMessageSquare size={16} className="text-slate-500" />
              Post a status note
            </h2>
            <p className="text-xs text-slate-500 -mt-1">
              Share blockers, questions, or status changes. Progress % stays tied to your steps
              {steps.length > 0 ? ' above' : ''}.
            </p>
            <textarea
              className="input min-h-[72px]"
              placeholder="e.g. Waiting for vendor quote on panel boards…"
              value={updateMsg}
              onChange={(e) => setUpdateMsg(e.target.value)}
            />
            <div>
              <label className="label">Change status (optional)</label>
              <select
                className="input"
                value={updateStatus}
                onChange={(e) => setUpdateStatus(e.target.value)}
              >
                <option value="">Keep current ({project.status})</option>
                {ENGINEER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn-primary" disabled={posting}>
              <FiSend size={16} /> {posting ? 'Posting…' : 'Post note'}
            </button>
          </form>
        )}

        {/* Activity history (steps + notes) */}
        {(project.progressUpdates || []).length > 0 && (
          <div className="card">
            <h2 className="section-title mb-3 flex items-center gap-2">
              <FiActivity size={16} className="text-slate-500" />
              Activity log
            </h2>
            <div className="space-y-0 max-h-72 overflow-y-auto divide-y divide-slate-100">
              {[...project.progressUpdates].reverse().map((u, i) => {
                const isStepEvent =
                  u.stepName != null ||
                  (u.message &&
                    (u.message.startsWith('Completed step:') ||
                      u.message.startsWith('Reopened step:')));
                return (
                  <div key={i} className="py-3 first:pt-0 last:pb-0 flex gap-3">
                    <div
                      className={`mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        isStepEvent
                          ? 'bg-brand-100 text-brand-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {isStepEvent ? <FiCheck size={14} /> : <FiMessageSquare size={14} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-slate-800 leading-snug">{u.message}</p>
                      <p className="text-xs text-slate-400 mt-1 flex flex-wrap gap-x-2">
                        {u.createdByName && <span>{u.createdByName}</span>}
                        {u.createdAt && (
                          <span>{format(new Date(u.createdAt), 'dd MMM yyyy HH:mm')}</span>
                        )}
                        {u.status && <span className="text-slate-500">· {u.status}</span>}
                        {u.progress != null && (
                          <span className="text-brand-600 font-medium">· {u.progress}%</span>
                        )}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <button
          type="button"
          className="btn-ghost text-sm"
          onClick={() => router.push('/engineer/dashboard')}
        >
          <FiChevronRight size={14} className="rotate-180" /> Back to my projects
        </button>
      </div>
    </DashboardLayout>
  );
}


