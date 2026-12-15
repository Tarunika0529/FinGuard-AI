import { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { fetchAdminOverview } from '../../services/api/adminApi';
import { extractApiError } from '../../services/api/client';
import type { AdminOverviewResponse } from '../../types';

const AdminDashboardPage = () => {
  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminOverview();
      setOverview(data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load administrator overview.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const stats = overview?.stats;
  const cards = [
    { label: 'Total Organizations', value: stats?.total_organizations ?? 0, icon: Building2, tone: 'text-cyan-400 bg-cyan-500/15' },
    { label: 'Active Organizations', value: stats?.active_organizations ?? 0, icon: CheckCircle2, tone: 'text-emerald-400 bg-emerald-500/15' },
    { label: 'Total Fraud Analysts', value: stats?.total_fraud_analysts ?? 0, icon: Users, tone: 'text-blue-400 bg-blue-500/15' },
    { label: 'Active Analyst Accounts', value: stats?.active_analyst_accounts ?? 0, icon: ShieldCheck, tone: 'text-cyan-300 bg-cyan-500/15' },
    { label: 'Pending Access Requests', value: stats?.pending_access_requests ?? 0, icon: KeyRound, tone: 'text-amber-400 bg-amber-500/15' },
    { label: 'Recently Created Accounts', value: stats?.recently_created_accounts ?? 0, icon: UserPlus, tone: 'text-indigo-400 bg-indigo-500/15' },
  ];

  const statusSummary = overview?.account_status_summary ?? { active: 0, inactive: 0, revoked: 0, pending: 0 };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-400">
            Platform Governance
          </div>
          <h1 className="mt-1.5 text-3xl font-semibold text-white">Administrator Dashboard</h1>
        </div>
        <button
          type="button"
          onClick={() => void loadOverview()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-200 transition hover:bg-cyan-500/20 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh metrics
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {cards.map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75 p-5 shadow-lg backdrop-blur-md"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-slate-400">{label}</div>
                <div className="mt-3 text-3xl font-semibold text-white">{loading && !overview ? '—' : value}</div>
              </div>
              <div className={`rounded-xl p-2.5 ${tone}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Organization Overview</h2>
            <Link to="/admin/organizations" className="text-xs font-medium text-cyan-400 hover:text-cyan-300">
              Manage organizations →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                  <th className="pb-3 pr-4">Org ID</th>
                  <th className="pb-3 pr-4">Organization</th>
                  <th className="pb-3 pr-4">Analysts</th>
                  <th className="pb-3 pr-4">Transactions</th>
                  <th className="pb-3 pr-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {(overview?.organization_overview ?? []).map((org) => (
                  <tr key={org.organization_id} className="border-b border-slate-800/70">
                    <td className="py-3 pr-4 font-mono text-xs text-cyan-300">{org.organization_id}</td>
                    <td className="py-3 pr-4 font-medium text-white">{org.organization_name}</td>
                    <td className="py-3 pr-4 text-slate-300">
                      {org.active_analyst_count ?? 0} / {org.analyst_count ?? 0} active
                    </td>
                    <td className="py-3 pr-4 text-slate-300">{org.usage?.transactions ?? 0}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          org.status === 'APPROVED' || org.status === 'ACTIVE'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : org.status === 'PENDING'
                              ? 'bg-amber-500/15 text-amber-300'
                              : 'bg-red-500/15 text-red-300'
                        }`}
                      >
                        {org.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <h2 className="mb-4 text-lg font-semibold text-white">Account Status Summary</h2>
          <div className="space-y-3">
            {[
              { label: 'Active Analysts', count: statusSummary.active, color: 'bg-emerald-400' },
              { label: 'Inactive Accounts', count: statusSummary.inactive, color: 'bg-slate-400' },
              { label: 'Pending Access Requests', count: statusSummary.pending, color: 'bg-amber-400' },
              { label: 'Revoked Access', count: statusSummary.revoked, color: 'bg-red-400' },
            ].map((item) => {
              const total = Math.max(
                1,
                statusSummary.active + statusSummary.inactive + statusSummary.pending + statusSummary.revoked,
              );
              const pct = Math.round((item.count / total) * 100);
              return (
                <div key={item.label} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-300">{item.label}</span>
                    <span className="font-semibold text-white">{item.count}</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                    <div className={`h-full rounded-full ${item.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Pending Access Requests</h2>
            <Link to="/admin/access" className="text-xs font-medium text-cyan-400 hover:text-cyan-300">
              Review all →
            </Link>
          </div>
          <div className="space-y-3">
            {(overview?.pending_organizations ?? []).map((org) => (
              <div key={org.organization_id} className="rounded-xl border border-amber-500/20 bg-slate-950/70 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-medium text-white">{org.organization_name}</div>
                  <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                    ORG {org.status}
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-400">{org.official_email}</div>
                <div className="mt-2 text-xs text-cyan-300">
                  {org.organization_type || 'Organization'} · {org.requested_analysts ?? 1} analysts requested
                </div>
              </div>
            ))}
            {(overview?.pending_requests ?? []).map((req) => (
              <div key={req.request_id} className="rounded-xl border border-amber-500/20 bg-slate-950/70 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-medium text-white">{req.name}</div>
                  <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                    {req.status}
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-400">{req.email}</div>
                <div className="mt-2 text-xs text-cyan-300">{req.organization_name || req.organization_id}</div>
              </div>
            ))}
            {(overview?.pending_organizations ?? []).length === 0 && (overview?.pending_requests ?? []).length === 0 && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4 text-sm text-slate-400">
                No pending organization or analyst approvals.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Recently Added Organizations</h2>
            <Link to="/admin/organizations" className="text-xs font-medium text-cyan-400 hover:text-cyan-300">
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {(overview?.recent_organizations ?? []).map((org) => (
              <div key={org.organization_id} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                <div className="flex items-center justify-between">
                  <div className="font-medium text-white">{org.organization_name}</div>
                  <span className="font-mono text-xs text-cyan-400">{org.organization_id}</span>
                </div>
                <div className="mt-1 text-xs text-slate-400">{org.official_email}</div>
                <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                  <span>Contact: {org.contact_person}</span>
                  <span>{new Date(org.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <UserPlus className="h-4 w-4 text-cyan-400" /> Recently Created Accounts
            </h2>
            <Link to="/admin/analysts" className="text-xs font-medium text-cyan-400 hover:text-cyan-300">
              Manage analysts →
            </Link>
          </div>
          <div className="space-y-3">
            {(overview?.recently_created_list ?? []).length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4 text-sm text-slate-400">
                No analyst accounts created in the last 7 days.
              </div>
            ) : (
              overview?.recently_created_list.slice(0, 6).map((analyst) => (
                <div key={analyst.user_id} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-medium text-white">{analyst.name}</div>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${analyst.status === 'ACTIVE' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-500/20 text-slate-300'}`}>
                      {analyst.status}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate-400">{analyst.email}</div>
                  <div className="mt-2 flex items-center justify-between text-xs text-cyan-300">
                    <span>{analyst.organization_name || analyst.organization_id}</span>
                    <span className="text-slate-500">
                      {analyst.created_at ? new Date(analyst.created_at).toLocaleDateString() : '—'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
