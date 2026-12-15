import { useCallback, useEffect, useState } from 'react';
import {
  BellRing,
  CheckCheck,
  Clock3,
  Eye,
  MessageSquareText,
  RefreshCw,
  Search,
  Send,
  X,
} from 'lucide-react';
import { fetchOrganizations } from '../../services/api/adminApi';
import { extractApiError } from '../../services/api/client';
import {
  fetchAdminIssueReports,
  markAllIssueReportsRead,
  markIssueReportRead,
  updateAdminIssueReport,
} from '../../services/api/issueApi';
import type { IssueReport, IssueStatus, Organization } from '../../types';

const statusClasses: Record<IssueStatus, string> = {
  NEW: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  IN_PROGRESS: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  RESOLVED: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

const AlertsReportsPage = () => {
  const [reports, setReports] = useState<IssueReport[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [stats, setStats] = useState({ total: 0, unread: 0, new: 0, in_progress: 0, resolved: 0 });

  const [orgFilter, setOrgFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [selectedReport, setSelectedReport] = useState<IssueReport | null>(null);
  const [editStatus, setEditStatus] = useState<IssueStatus>('NEW');
  const [adminResponse, setAdminResponse] = useState('');
  const [saving, setSaving] = useState(false);

  const loadReports = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setError('');
      try {
        const res = await fetchAdminIssueReports({
          organization_id: orgFilter,
          status: statusFilter,
          search,
          date: dateFilter,
        });
        setReports(res.reports);
        setStats(res.stats);
      } catch (err) {
        if (!silent) {
          setError(extractApiError(err, 'Failed to load analyst issue reports.'));
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [orgFilter, statusFilter, search, dateFilter],
  );

  useEffect(() => {
    fetchOrganizations()
      .then(setOrganizations)
      .catch(() => {});
  }, []);

  useEffect(() => {
    void loadReports(false);
    const intervalId = window.setInterval(() => {
      void loadReports(true);
    }, 8000);
    return () => window.clearInterval(intervalId);
  }, [loadReports]);

  const openReportDetail = async (report: IssueReport) => {
    setSelectedReport(report);
    setEditStatus(report.status);
    setAdminResponse(report.admin_response || '');
    setNotice('');
    if (!report.is_read) {
      try {
        const updated = await markIssueReportRead(report.report_id);
        setSelectedReport(updated);
        await loadReports(true);
      } catch {
        // Keep drawer open even if read marker fails
      }
    }
  };

  const handleMarkAllRead = async () => {
    setError('');
    setNotice('');
    try {
      await markAllIssueReportsRead();
      setNotice('All reports marked as read.');
      await loadReports(true);
    } catch (err) {
      setError(extractApiError(err, 'Failed to mark reports as read.'));
    }
  };

  const handleSaveReportUpdate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedReport || saving) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const updated = await updateAdminIssueReport(selectedReport.report_id, {
        status: editStatus,
        admin_response: adminResponse,
        is_read: true,
      });
      setSelectedReport(null);
      setNotice(`Updated report ${updated.report_id} (${updated.status}).`);
      await loadReports(true);
    } catch (err) {
      setError(extractApiError(err, 'Failed to update issue report.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-400">
            Analyst Escalations &amp; Support
          </div>
          <h1 className="mt-1.5 flex items-center gap-2.5 text-3xl font-semibold text-white">
            Alerts &amp; Reports
            {stats.unread > 0 && (
              <span className="rounded-full bg-red-500/20 px-2.5 py-0.5 text-xs font-semibold text-red-300 ring-1 ring-red-500/40">
                {stats.unread} unread
              </span>
            )}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {stats.unread > 0 && (
            <button
              type="button"
              onClick={() => void handleMarkAllRead()}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2 text-sm font-medium text-emerald-200 hover:bg-emerald-500/25"
            >
              <CheckCheck className="h-4 w-4" />
              Mark all read
            </button>
          )}
          <button
            type="button"
            onClick={() => void loadReports(false)}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-200 hover:bg-cyan-500/20"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Total Reports', val: stats.total, tone: 'text-white' },
          { label: 'Unread Alerts', val: stats.unread, tone: 'text-red-300' },
          { label: 'New', val: stats.new, tone: 'text-amber-300' },
          { label: 'In Progress', val: stats.in_progress, tone: 'text-cyan-300' },
          { label: 'Resolved', val: stats.resolved, tone: 'text-emerald-300' },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
            <div className="text-xs text-slate-400">{card.label}</div>
            <div className={`mt-2 text-2xl font-semibold ${card.tone}`}>{card.val}</div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_210px_170px_170px]">
          <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by analyst name or email..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>
          <select
            value={orgFilter}
            onChange={(e) => setOrgFilter(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-slate-200 outline-none"
          >
            <option value="ALL">All Organizations</option>
            {organizations.map((org) => (
              <option key={org.organization_id} value={org.organization_id}>
                {org.organization_name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-slate-200 outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="NEW">NEW</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="RESOLVED">RESOLVED</option>
          </select>
          <input
            type="date"
            aria-label="Filter by submission date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-slate-200 outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {notice}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3.5">Report</th>
                <th className="px-4 py-3.5">Analyst</th>
                <th className="px-4 py-3.5">Organization</th>
                <th className="px-4 py-3.5">Reported Problem</th>
                <th className="px-4 py-3.5">Message</th>
                <th className="px-4 py-3.5">Submitted</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Action</th>
              </tr>
            </thead>
            <tbody>
              {!loading && reports.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-400">
                    No issue reports match your filters.
                  </td>
                </tr>
              ) : (
                reports.map((report) => (
                  <tr
                    key={report.report_id}
                    className={`border-t border-slate-800/80 transition hover:bg-slate-800/35 ${
                      !report.is_read ? 'bg-cyan-500/5' : ''
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        {!report.is_read && (
                          <span className="h-2 w-2 rounded-full bg-red-400" title="Unread report" />
                        )}
                        <span className="font-mono text-xs text-cyan-300">{report.report_id}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-white">{report.analyst_name}</div>
                      <div className="text-xs text-slate-400">{report.analyst_email}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="text-slate-200">{report.organization_name}</div>
                      <div className="font-mono text-[11px] text-slate-500">{report.organization_id}</div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-white">{report.problem}</td>
                    <td className="max-w-xs px-4 py-3.5 text-xs text-slate-300">
                      <div className="line-clamp-2">
                        {report.description || <span className="italic text-slate-500">No message</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-400">
                      {new Date(report.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusClasses[report.status]}`}>
                        {report.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => void openReportDetail(report)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Review
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-cyan-500/25 bg-[#071126] p-6 text-slate-100 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <BellRing className="h-4 w-4 text-cyan-400" />
                  <span className="font-mono text-xs text-cyan-300">{selectedReport.report_id}</span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusClasses[selectedReport.status]}`}>
                    {selectedReport.status}
                  </span>
                </div>
                <h2 className="mt-1.5 text-xl font-semibold text-white">{selectedReport.problem}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:text-white"
                aria-label="Close detail"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-sm">
                <div className="text-xs text-slate-400">Submitted By</div>
                <div className="mt-1 font-medium text-white">{selectedReport.analyst_name}</div>
                <div className="text-xs text-slate-400">{selectedReport.analyst_email}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-sm">
                <div className="text-xs text-slate-400">Organization &amp; Time</div>
                <div className="mt-1 font-medium text-cyan-300">
                  {selectedReport.organization_name} ({selectedReport.organization_id})
                </div>
                <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                  <Clock3 className="h-3 w-3" />
                  {new Date(selectedReport.created_at).toLocaleString()}
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Original Analyst Message (Read-only)
              </div>
              <div className="mt-1.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-sm text-slate-200">
                {selectedReport.description || (
                  <span className="italic text-slate-500">No additional message provided by the analyst.</span>
                )}
              </div>
            </div>

            <form onSubmit={handleSaveReportUpdate} className="mt-5 space-y-4 border-t border-slate-800 pt-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="report-status-select" className="text-xs font-medium text-slate-300">
                    Update Status
                  </label>
                  <select
                    id="report-status-select"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as IssueStatus)}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none"
                  >
                    <option value="NEW">NEW</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <div className="w-full rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5 text-xs text-slate-400">
                    {selectedReport.responded_by
                      ? `Last responded by ${selectedReport.responded_by}`
                      : 'No admin response sent yet'}
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="admin-response-input" className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                  <MessageSquareText className="h-3.5 w-3.5 text-cyan-400" />
                  Admin Response
                </label>
                <textarea
                  id="admin-response-input"
                  rows={3}
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.target.value)}
                  placeholder="Write an update or resolution note visible to the analyst..."
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Status & Response'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlertsReportsPage;
