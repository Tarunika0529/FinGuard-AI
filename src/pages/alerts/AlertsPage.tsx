import { useEffect, useState } from 'react';
import { fetchOrgAlerts } from '../../services/api/analystApi';
import type { Alert } from '../../types';

const AlertsPage = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    fetchOrgAlerts()
      .then(setAlerts)
      .catch(() => setAlerts([]));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-blue-500">Threat notification</div>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">Alerts</h1>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-medium">Alert ID</th>
                <th className="px-4 py-3 font-medium">Priority</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Transaction</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Analyst</th>
                <th className="px-4 py-3 font-medium">Timestamp</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((alert) => (
                <tr key={alert.id} className="border-t border-slate-200 dark:border-slate-800">
                  <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-100">{alert.id}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-red-500/10 px-2 py-1 text-xs text-red-500">{alert.priority}</span></td>
                  <td className="px-4 py-3">{alert.type}</td>
                  <td className="px-4 py-3">{alert.transactionId}</td>
                  <td className="px-4 py-3">{alert.customer}</td>
                  <td className="px-4 py-3">{alert.assignedAnalyst}</td>
                  <td className="px-4 py-3">{new Date(alert.timestamp).toLocaleString()}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-amber-500/10 px-2 py-1 text-xs text-amber-500">{alert.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AlertsPage;
