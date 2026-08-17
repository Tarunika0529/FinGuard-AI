import { ArrowUpRight, ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  previous: string;
  indicator: string;
  icon: ReactNode;
}

export const StatCard = ({ title, value, change, previous, indicator, icon }: StatCardProps) => (
  <div className="card-surface group relative overflow-hidden p-5 transition duration-200 hover:-translate-y-1 hover:shadow-xl">
    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400" />
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
        <div className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">{value}</div>
      </div>
      <div className="rounded-xl bg-blue-500/10 p-2 text-blue-500 dark:bg-blue-500/20">{icon}</div>
    </div>

    <div className="mt-4 flex items-center justify-between">
      <div className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
        <ArrowUpRight className="h-3.5 w-3.5" />
        {change}
      </div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{previous}</div>
    </div>

    <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
      <ShieldAlert className="h-3.5 w-3.5 text-amber-500" />
      {indicator}
    </div>
  </div>
);
