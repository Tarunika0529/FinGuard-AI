import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { fraudTrendData } from '../../data/mockData';
import { fetchOrgAnalytics } from '../../services/api/analystApi';

const pieColors = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];

const AnalyticsPage = () => {
  const [riskDistribution, setRiskDistribution] = useState<Array<{ name: string; value: number }>>([]);
  const [fraudByCountry, setFraudByCountry] = useState<Array<{ country: string; fraud: number }>>([]);
  const [fraudByMerchant, setFraudByMerchant] = useState<Array<{ merchant: string; value: number }>>([]);

  useEffect(() => {
    fetchOrgAnalytics()
      .then((res) => {
        setRiskDistribution(res.risk_distribution);
        setFraudByCountry(res.fraud_by_country);
        setFraudByMerchant(res.fraud_by_merchant);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-[0.22em] text-blue-500">Risk analytics</div>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">Analytics</h1>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="card-surface p-5">
          <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Fraud by month</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={fraudTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Legend />
                <Bar dataKey="fraud" fill="#60a5fa" radius={[8, 8, 0, 0]} />
                <Line type="monotone" dataKey="volume" stroke="#22d3ee" strokeWidth={2} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Risk distribution</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={riskDistribution} dataKey="value" nameKey="name" innerRadius={52} outerRadius={88} paddingAngle={3}>
                  {riskDistribution.map((entry, index) => (
                    <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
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
                <Bar dataKey="fraud" fill="#2563eb" radius={[8, 8, 0, 0]} />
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
                <Bar dataKey="value" fill="#14b8a6" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
