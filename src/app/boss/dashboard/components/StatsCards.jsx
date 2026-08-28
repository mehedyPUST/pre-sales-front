'use client';

import { FiFolder, FiZap, FiAward, FiXCircle } from 'react-icons/fi';

const cards = [
  {
    key: 'total',
    label: 'Total Projects',
    color: 'from-slate-600 to-slate-800',
    bg: 'bg-slate-100',
    icon: FiFolder,
  },
  {
    key: 'active',
    label: 'Active',
    color: 'from-emerald-500 to-emerald-700',
    bg: 'bg-emerald-50',
    icon: FiZap,
  },
  {
    key: 'won',
    label: 'Won',
    color: 'from-purple-500 to-purple-700',
    bg: 'bg-purple-50',
    icon: FiAward,
  },
  {
    key: 'lost',
    label: 'Lost',
    color: 'from-red-500 to-red-700',
    bg: 'bg-red-50',
    icon: FiXCircle,
  },
];

export default function StatsCards({ stats = {} }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div key={c.key} className={`card ${c.bg} border-0`}>
            <div className="flex items-center gap-3">
              <div
                className={`stat-icon bg-gradient-to-br ${c.color} text-white shadow-md flex items-center justify-center`}
              >
                <Icon size={18} />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800 tracking-tight">
                  {stats[c.key] ?? 0}
                </p>
                <p className="text-xs font-medium text-slate-500">{c.label}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
