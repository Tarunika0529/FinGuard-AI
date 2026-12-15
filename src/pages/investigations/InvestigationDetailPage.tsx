import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import apiClient from '../../services/api/client';
import type { GraphNode, Transaction } from '../../types';

const InvestigationDetailPage = () => {
  const { transactionId } = useParams();
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!transactionId) return;
    apiClient
      .get<{ transaction: Transaction; connected_entities: GraphNode[] }>(`/api/investigations/${encodeURIComponent(transactionId)}`)
      .then(({ data }) => {
        setTransaction(data.transaction);
        setNodes(data.connected_entities);
        setNotFound(false);
      })
      .catch(() => {
        setNotFound(true);
      });
  }, [transactionId]);

  if (notFound) {
    return (
      <div className="space-y-4">
        <Link to="/investigations" className="inline-flex items-center gap-2 text-sm text-blue-500"><ArrowLeft className="h-4 w-4" /> Back</Link>
        <div className="card-surface p-6 text-slate-300">Transaction not found within your organization.</div>
      </div>
    );
  }

  if (!transaction) {
    return <div className="card-surface p-6 text-slate-400">Loading investigation workspace...</div>;
  }

  const riskFactors = [
    'Shared device across multiple accounts',
    'Suspicious IP relationship',
    'High transaction velocity',
    'Destination account has prior fraud history',
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link to="/investigations" className="inline-flex items-center gap-2 text-sm text-blue-500"><ArrowLeft className="h-4 w-4" /> Back</Link>
        <button type="button" className="rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-blue-500/20">Generate Evidence Summary</button>
      </div>

      <div className="card-surface p-6">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-blue-500">Fraud investigation</div>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">{transaction.id}</h1>
          </div>
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-500">
            Risk Level: {transaction.riskScore >= 85 ? 'CRITICAL' : transaction.riskScore >= 70 ? 'HIGH' : 'MODERATE'}
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"><div className="text-xs text-slate-500 dark:text-slate-400">Amount</div><div className="mt-2 text-xl font-semibold">{transaction.amount.toLocaleString()} {transaction.currency}</div></div>
          <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"><div className="text-xs text-slate-500 dark:text-slate-400">Customer</div><div className="mt-2 text-xl font-semibold">{transaction.customerName}</div></div>
          <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"><div className="text-xs text-slate-500 dark:text-slate-400">Merchant</div><div className="mt-2 text-xl font-semibold">{transaction.merchantName}</div></div>
          <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"><div className="text-xs text-slate-500 dark:text-slate-400">Country</div><div className="mt-2 text-xl font-semibold">{transaction.country}</div></div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <div className="card-surface p-5">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Risk assessment</h3>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Risk score</div>
                <div className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">{transaction.riskScore}/100</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Fraud probability</div>
                <div className="mt-2 text-3xl font-semibold text-red-500">{(transaction.fraudProbability * 100).toFixed(0)}%</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Risk level</div>
                <div className="mt-2 text-3xl font-semibold text-amber-500">{transaction.riskScore >= 85 ? 'CRITICAL' : 'HIGH'}</div>
              </div>
            </div>
          </div>

          <div className="card-surface p-5">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Why this transaction is risky</h3>
            <div className="mt-5 space-y-4">
              {riskFactors.map((factor, index) => (
                <div key={factor}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-slate-600 dark:text-slate-300">{factor}</span>
                    <span className="font-medium text-slate-800 dark:text-white">{[28, 22, 18, 14][index]} </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800">
                    <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-500" style={{ width: `${[28, 22, 18, 14][index]}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card-surface p-5">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Connected entities</h3>
            <div className="mt-4 space-y-3">
              {nodes.slice(0, 4).map((node) => (
                <div key={node.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                  <div>
                    <div className="font-medium text-slate-800 dark:text-slate-100">{node.label}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{node.type}</div>
                  </div>
                  <div className="text-sm text-red-500">Risk {node.riskScore}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface p-5">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">AI evidence summary</h3>
            <div className="mt-4 rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-4 text-sm text-cyan-100">
              Graph analysis for {transaction.id} highlights linked entity risk across {transaction.deviceId} and {transaction.ipId} with {transaction.merchantName}.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvestigationDetailPage;
