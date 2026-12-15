import { useEffect, useState } from 'react';
import { Download, FileText, Printer as PrintIcon, Share2 } from 'lucide-react';
import { fetchOrgReports } from '../../services/api/analystApi';
import type { FraudCase } from '../../types';

const ReportsPage = () => {
  const [reports, setReports] = useState<FraudCase[]>([]);

  useEffect(() => {
    fetchOrgReports()
      .then(setReports)
      .catch(() => setReports([]));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-blue-500">Evidence package</div>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">Fraud Reports</h1>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">Generate Report</button>
          <button type="button" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"><PrintIcon /></button>
        </div>
      </div>

      <div className="card-surface p-6">
        {reports.map((report) => (
          <div key={report.id} className="space-y-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.18em] text-blue-500">Investigation Summary</div>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">{report.id}</h2>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-3 py-2 text-sm font-medium text-white"><Download className="h-4 w-4" /> Export PDF</button>
                <button type="button" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"><Share2 className="h-4 w-4" /> Share</button>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"><div className="text-xs text-slate-500 dark:text-slate-400">Risk Score</div><div className="mt-2 text-2xl font-semibold">{report.priority === 'Critical' ? '93' : '81'}</div></div>
              <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"><div className="text-xs text-slate-500 dark:text-slate-400">Fraud Probability</div><div className="mt-2 text-2xl font-semibold">94%</div></div>
              <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"><div className="text-xs text-slate-500 dark:text-slate-400">Customer</div><div className="mt-2 font-medium">{report.customer}</div></div>
              <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"><div className="text-xs text-slate-500 dark:text-slate-400">Assigned analyst</div><div className="mt-2 font-medium">{report.assignedAnalyst}</div></div>
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="mb-3 flex items-center gap-2 font-medium text-slate-900 dark:text-white"><FileText className="h-4 w-4 text-blue-500" /> Evidence</div>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {report.evidence.map((item) => <li key={item} className="list-disc pl-5">{item}</li>)}
                </ul>
              </div>
              <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="mb-3 flex items-center gap-2 font-medium text-slate-900 dark:text-white"><FileText className="h-4 w-4 text-cyan-500" /> Recommended action</div>
                <div className="text-sm text-slate-600 dark:text-slate-300">{report.recommendedAction}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReportsPage;
