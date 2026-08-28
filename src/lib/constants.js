export const SYSTEMS = [
  'Power Work', 'ELV', 'ICT', 'CCTV', 'FIRE',
  'Data Center', 'Cooling', 'Generator', 'Etc',
];

export const TASK_TYPES = [
  'Material Take-Off', 'Quantity Survey', 'Technical Proposal',
  'Compliance Matrix', 'BOQ Preparation', 'Vendor Coordination',
  'Costing Support', 'Design Review', 'Shop Drawings Review',
  'Clarification Response', 'Tender Submission', 'Documentation Control',
  'Material Submittal',
];

export const PROJECT_STATUSES = [
  'Not Started', 'In Progress', 'Waiting for Information',
  'Under Review', 'Submitted', 'Review Required', 'Won', 'Lost', 'On Hold', 'Cancelled',
];

export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

export const STATUS_COLORS = {
  'Not Started': 'bg-slate-100 text-slate-600',
  'In Progress': 'bg-emerald-100 text-emerald-800',
  'Waiting for Information': 'bg-orange-100 text-orange-700',
  'Under Review': 'bg-purple-100 text-purple-800',
  Submitted: 'bg-emerald-100 text-emerald-700',
  'Review Required': 'bg-orange-100 text-orange-800',
  Won: 'bg-emerald-100 text-emerald-800',
  Lost: 'bg-red-100 text-red-700',
  'On Hold': 'bg-slate-200 text-slate-600',
  Cancelled: 'bg-red-100 text-red-800',
};

export const PRIORITY_COLORS = {
  Low: 'bg-slate-100 text-slate-600',
  Medium: 'bg-purple-100 text-purple-700',
  High: 'bg-orange-100 text-orange-700',
  Critical: 'bg-red-100 text-red-700',
};

export const CHART_PALETTE = [
  '#10b981', '#a855f7', '#f97316', '#ef4444', '#64748b', '#34d399', '#c084fc',
];
