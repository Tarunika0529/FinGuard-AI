import { useEffect, useState } from 'react';
import { Activity, AlertTriangle, BadgeAlert, BellRing, CircleDollarSign, FileCheck2, Shield, ShieldAlert, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ReportIssueModal } from '../../components/issues/ReportIssueModal';
import { fraudTrendData } from '../../data/mockData';
import { StatCard } from '../../components/ui/StatCard';
import { fetchDashboardSummary, type DashboardSummaryResponse } from '../../services/api/analystApi';

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444'];

const DashboardPage = () => {
  const [data, setData] = useState<DashboardSummaryResponse | null>(null);
  const [issueModalOpen, setIssueModalOpen] = useState(false);

  useEffect(() => {
    fetchDashboardSummary()
      .then((res) => setData(res))
      .catch(() => setData(null));
  }, []);

  const summary = data?.summary;
  const statCards = [
    {
      title: 'Total Transactions',
      value: summary ? String(summary.total_transactions) : '0',
      change: '+12.4%',
      previous: 'vs last month',
      indicator: 'Low risk',
      icon: <CircleDollarSign className="h-5 w-5" />,
    },
    {
      title: 'Fraudulent Transactions',
      value: summary ? String(summary.high_risk_transactions) : '0',
      change: '+8.9%',
      previous: 'vs prior period',
      indicator: 'Elevated',
      icon: <ShieldAlert className="h-5 w-5" />,
    },
    {
      title: 'High-Risk Customers',
      value: summary ? String(summary.high_risk_customers) : '0',
      change: '+6.3%',
      previous: 'vs last month',
      indicator: 'Critical',
      icon: <Users className="h-5 w-5" />,
    },
    {
      title: 'Active Fraud Cases',
      value: summary ? String(summary.active_cases) : '0',
      change: '+4.1%',
      previous: 'vs last month',
      indicator: 'In review',
      icon: <BadgeAlert className="h-5 w-5" />,
    },
    {
      title: 'Fraud Rings Detected',
      value: summary ? String(summary.flagged_transactions) : '0',
      change: '+2.6%',
      previous: 'vs prior period',
      indicator: 'Monitored',
      icon: <Activity className="h-5 w-5" />,
    },
    {
      title: 'AI Investigations Completed',
      value: summary ? String(summary.total_alerts) : '0',
      change: '+18.2%',
      previous: 'vs last month',
      indicator: 'Excellent',
      icon: <BellRing className="h-5 w-5" />,
    },
  ];

  const riskDistribution = data?.risk_distribution ?? [];
  const fraudByCountry = data?.fraud_by_country ?? [];
  const fraudByMerchant = data?.fraud_by_merchant ?? [];
  const recentAlerts = data?.recent_alerts ?? [];
  const recentInvestigations = data?.recent_investigations ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-medium uppercase tracking-[0.22em] text-blue-500">
            Threat overview{data?.organization_name ? ` • ${data.organization_name}` : ''}
          </div>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">Investigator Dashboard</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIssueModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/15 px-3.5 py-2 text-sm font-medium text-cyan-600 transition hover:bg-cyan-500/25 dark:text-cyan-200"
          >
            <AlertTriangle className="h-4 w-4" />
            Report an Issue
          </button>
          <Link
            to="/my-reports"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <FileCheck2 className="h-4 w-4" />
            My Reports
          </Link>
          <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 px-3 py-2 text-sm text-blue-600 dark:text-blue-300">Last sync: live</div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {statCards.map((item) => (
          <StatCard
            key={item.title}
            title={item.title}
            value={item.value}
            change={item.change}
            previous={item.previous}
            indicator={item.indicator}
            icon={item.icon}
          />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="card-surface p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Fraud trends</h3>
            <span className="text-xs uppercase tracking-[0.18em] text-slate-500">30-day model view</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={fraudTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="volume" fill="#3b82f6" fillOpacity={0.2} stroke="#3b82f6" name="Volume" />
                <Line type="monotone" dataKey="fraud" stroke="#22c55e" strokeWidth={3} name="Fraud" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Risk distribution</h3>
            <Shield className="h-5 w-5 text-blue-500" />
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={riskDistribution} dataKey="value" nameKey="name" innerRadius={52} outerRadius={86} paddingAngle={2}>
                  {riskDistribution.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid gap-2 text-sm">
            {riskDistribution.map((entry, index) => (
              <div key={entry.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[index % COLORS.length] }} /> {entry.name}</div>
                <span className="font-medium text-slate-700 dark:text-slate-200">{entry.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="card-surface p-5">
          <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Fraud by country</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fraudByCountry}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="country" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="fraud" radius={[8, 8, 0, 0]} fill="#60a5fa" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Fraud by merchant</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={fraudByMerchant}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis type="number" stroke="#94a3b8" />
                <YAxis type="category" dataKey="merchant" width={120} stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="value" radius={[0, 8, 8, 0]} fill="#22d3ee" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="card-surface p-5">
          <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Recent alerts</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="pb-3 pr-4 font-medium">Alert ID</th>
                  <th className="pb-3 pr-4 font-medium">Severity</th>
                  <th className="pb-3 pr-4 font-medium">Transaction</th>
                  <th className="pb-3 pr-4 font-medium">Customer</th>
                  <th className="pb-3 pr-4 font-medium">Risk</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentAlerts.map((alert) => (
                  <tr key={alert.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-3 pr-4 font-medium text-slate-800 dark:text-slate-200">{alert.id}</td>
                    <td className="py-3 pr-4"><span className="rounded-full bg-red-500/10 px-2 py-1 text-xs font-medium text-red-500">{alert.priority}</span></td>
                    <td className="py-3 pr-4">{alert.transactionId}</td>
                    <td className="py-3 pr-4">{alert.customer}</td>
                    <td className="py-3 pr-4">{alert.priority === 'Critical' ? '95' : '72'}</td>
                    <td className="py-3 pr-4"><span className="rounded-full bg-amber-500/10 px-2 py-1 text-xs text-amber-500">{alert.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-surface p-5">
          <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Recent investigations</h3>
          <div className="space-y-3">
            {recentInvestigations.map((item) => (
              <div key={item.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-medium text-slate-800 dark:text-slate-100">{item.id}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{item.customer}</div>
                  </div>
                  <span className="rounded-full bg-cyan-500/10 px-2 py-1 text-xs text-cyan-500">{item.status}</span>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{item.transactionId}</span>
                  <span>{item.analyst}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-amber-500">Risk {item.risk}</span>
                  <span className="text-slate-500 dark:text-slate-400">{new Date(item.timestamp).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <ReportIssueModal open={issueModalOpen} onClose={() => setIssueModalOpen(false)} />
    </div>
  );
};

export default DashboardPage;
