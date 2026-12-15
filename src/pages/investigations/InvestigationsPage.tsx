import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchOrgInvestigations } from '../../services/api/analystApi';
import type { Investigation } from '../../types';

const InvestigationsPage = () => {
  const [investigations, setInvestigations] = useState<Investigation[]>([]);

  useEffect(() => {
    fetchOrgInvestigations()
      .then(setInvestigations)
      .catch(() => setInvestigations([]));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-blue-500">Investigation workflow</div>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">Investigations</h1>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-medium">Investigation ID</th>
                <th className="px-4 py-3 font-medium">Transaction ID</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Analyst</th>
                <th className="px-4 py-3 font-medium">Risk</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {investigations.map((item) => (
                <tr key={item.id} className="border-t border-slate-200 dark:border-slate-800">
                  <td className="px-4 py-3 font-medium text-blue-500"><Link to={`/investigations/${item.transactionId}`}>{item.id}</Link></td>
                  <td className="px-4 py-3">{item.transactionId}</td>
                  <td className="px-4 py-3">{item.customer}</td>
                  <td className="px-4 py-3">{item.analyst}</td>
                  <td className="px-4 py-3">{item.risk}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-cyan-500/10 px-2 py-1 text-xs text-cyan-500">{item.status}</span></td>
                  <td className="px-4 py-3">{new Date(item.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InvestigationsPage;
