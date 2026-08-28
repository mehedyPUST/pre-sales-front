'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../../../lib/axios';
import { unwrapList, unwrapData } from '../../../../lib/apiHelpers';
import DashboardLayout from '../../../../components/DashboardLayout';
import { SYSTEMS, TASK_TYPES, PRIORITIES } from '../../../../lib/constants';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function NewProjectPage() {
  const router = useRouter();
  const [engineers, setEngineers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    client: '',
    system: SYSTEMS[0],
    taskType: TASK_TYPES[0],
    submissionDeadline: '',
    bidOpeningDate: '',
    opportunityValue: '',
    priority: 'Medium',
    remarks: '',
    steps: [{ name: '', assignedEngineer: '', deadline: '' }],
  });

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/auth/users?role=engineer');
        setEngineers(unwrapList(res));
      } catch {
        setEngineers([]);
      }
    })();
  }, []);

  const update = (key, val) => setForm((f) => ({ ...f, [key]: val }));
  const updateStep = (idx, key, val) => {
    setForm((f) => {
      const steps = [...f.steps];
      steps[idx] = { ...steps[idx], [key]: val };
      return { ...f, steps };
    });
  };
  const addStep = () => setForm((f) => ({ ...f, steps: [...f.steps, { name: '', assignedEngineer: '', deadline: '' }] }));
  const removeStep = (idx) => setForm((f) => ({ ...f, steps: f.steps.filter((_, i) => i !== idx) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.client || !form.submissionDeadline) {
      toast.error('Name, client and deadline are required');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        client: form.client,
        system: form.system,
        submissionDeadline: form.submissionDeadline,
        bidOpeningDate: form.bidOpeningDate || undefined,
        opportunityValue: Number(form.opportunityValue) || 0,
        priority: form.priority,
        remarks: form.remarks,
        steps: form.steps
          .filter((s) => s.name.trim())
          .map((s) => ({
            name: s.name,
            assignedEngineer: s.assignedEngineer || null,
            deadline: s.deadline || null,
            isCompleted: false,
            remarks: '',
          })),
        assignedEngineers: form.steps.map((s) => s.assignedEngineer).filter(Boolean),
      };
      const res = await api.post('/projects', payload);
      toast.success('Project created');
      const created = unwrapData(res);
      const id = created?._id;
      router.push(id ? `/manager/projects/${id}` : '/manager/projects');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to create');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="New Project">
      <form onSubmit={handleSubmit} className="max-w-3xl space-y-5">
        <div className="card space-y-4">
          <h2 className="section-title flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Project Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Project Name *</label>
              <input className="input" value={form.name} onChange={(e) => update('name', e.target.value)} required />
            </div>
            <div>
              <label className="label">Client *</label>
              <input className="input" value={form.client} onChange={(e) => update('client', e.target.value)} required />
            </div>
            <div>
              <label className="label">System</label>
              <select className="input" value={form.system} onChange={(e) => update('system', e.target.value)}>
                {SYSTEMS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Task Type</label>
              <select className="input" value={form.taskType} onChange={(e) => update('taskType', e.target.value)}>
                {TASK_TYPES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Submission Deadline *</label>
              <input type="date" className="input" value={form.submissionDeadline} onChange={(e) => update('submissionDeadline', e.target.value)} required />
            </div>
            <div>
              <label className="label">Bid Opening Date</label>
              <input type="date" className="input" value={form.bidOpeningDate} onChange={(e) => update('bidOpeningDate', e.target.value)} />
            </div>
            <div>
              <label className="label">Opportunity Value (BDT)</label>
              <input type="number" className="input" value={form.opportunityValue} onChange={(e) => update('opportunityValue', e.target.value)} min="0" />
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="input" value={form.priority} onChange={(e) => update('priority', e.target.value)}>
                {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Remarks</label>
            <textarea className="input" value={form.remarks} onChange={(e) => update('remarks', e.target.value)} />
          </div>
        </div>

        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="section-title flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-500" />
              Steps / Work Items
            </h2>
            <button type="button" className="btn-secondary btn-sm" onClick={addStep}><FiPlus size={14} /> Add Step</button>
          </div>
          {form.steps.map((step, idx) => (
            <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end bg-slate-50/80 rounded-xl p-3 border border-slate-100">
              <div className="md:col-span-5">
                <label className="label">Step Name</label>
                <input className="input" value={step.name} onChange={(e) => updateStep(idx, 'name', e.target.value)} placeholder="e.g. BOQ Preparation" />
              </div>
              <div className="md:col-span-4">
                <label className="label">Assign Engineer</label>
                <select className="input" value={step.assignedEngineer} onChange={(e) => updateStep(idx, 'assignedEngineer', e.target.value)}>
                  <option value="">— Select —</option>
                  {engineers.map((eng) => (
                    <option key={eng._id} value={eng._id}>{eng.name}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="label">Deadline</label>
                <input type="date" className="input" value={step.deadline} onChange={(e) => updateStep(idx, 'deadline', e.target.value)} />
              </div>
              <div className="md:col-span-1 flex justify-end pb-0.5">
                {form.steps.length > 1 && (
                  <button type="button" className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-colors" onClick={() => removeStep(idx)}>
                    <FiTrash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create Project'}
          </button>
          <button type="button" className="btn-secondary" onClick={() => router.back()}>Cancel</button>
        </div>
      </form>
    </DashboardLayout>
  );
}
