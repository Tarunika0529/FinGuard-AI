import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Clock3, MessageSquareText, RefreshCw } from 'lucide-react';
import { ReportIssueModal } from '../../components/issues/ReportIssueModal';
import { extractApiError } from '../../services/api/client';
import { ANALYST_ISSUE_SYNC_EVENT, fetchMyIssueReports } from '../../services/api/issueApi';
import type { IssueReport, IssueStatus } from '../../types';

const statusBadgeClasses: Record<IssueStatus, string> = {
  NEW: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  IN_PROGRESS: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  RESOLVED: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

const MyReportsPage = () => {
  const [reports, setReports] = useState<IssueReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const loadReports = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const items = await fetchMyIssueReports();
      setReports(items);
    } catch (err) {
      if (!silent) {
        setError(extractApiError(err, 'Failed to load your submitted issue reports.'));
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReports(false);
    const intervalId = window.setInterval(() => {
      void loadReports(true);
    }, 8000);
    const onSync = () => void loadReports(true);
    window.addEventListener(ANALYST_ISSUE_SYNC_EVENT, onSync);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener(ANALYST_ISSUE_SYNC_EVENT, onSync);
    };
  }, [loadReports]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-xs font-medium uppercase tracking-[0.2em] text-blue-500">
            Support Tracking
          </div>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">My Reports</h1>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadReports()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/20"
          >
            <AlertTriangle className="h-4 w-4" />
            Report an Issue
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card-surface p-8 text-center text-sm text-slate-400">
          Loading your issue reports...
        </div>
      ) : reports.length === 0 ? (
        <div className="card-surface p-10 text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-cyan-400" />
          <div className="mt-3 text-base font-semibold text-white">No issue reports submitted yet</div>
          <p className="mt-1 text-sm text-slate-400">
            Need help with FinGuard AI? Submit an issue report and track administrator updates here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report.report_id} className="card-surface p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs text-cyan-400">{report.report_id}</span>
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadgeClasses[report.status]}`}>
                      {report.status}
                    </span>
                  </div>
                  <h2 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
                    {report.problem}
                  </h2>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Clock3 className="h-3.5 w-3.5" />
                  {new Date(report.created_at).toLocaleString()}
                </div>
              </div>

              <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                {report.description ? (
                  report.description
                ) : (
                  <span className="italic text-slate-500">No additional description provided.</span>
                )}
              </div>

              {report.admin_response && (
                <div className="mt-3 rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-3.5 text-sm">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-cyan-300">
                    <span className="flex items-center gap-1.5">
                      <MessageSquareText className="h-4 w-4" />
                      Admin Response
                    </span>
                    {report.responded_at && (
                      <span className="font-normal text-cyan-200/75">
                        {new Date(report.responded_at).toLocaleString()}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-slate-100">{report.admin_response}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <ReportIssueModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmitted={() => void loadReports()}
      />
    </div>
  );
};

export default MyReportsPage;
