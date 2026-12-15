import { Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchOrgTransactions } from '../../services/api/analystApi';
import type { Transaction } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';

const TransactionsPage = () => {
  const [query, setQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('All');
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    fetchOrgTransactions()
      .then(setTransactions)
      .catch(() => setTransactions([]));
  }, []);

  const filtered = useMemo(() => {
    return transactions.filter((transaction) => {
      const matchesQuery = !query || [transaction.id, transaction.customerName, transaction.merchantName].join(' ').toLowerCase().includes(query.toLowerCase());
      const matchesCountry = selectedCountry === 'All' || transaction.country === selectedCountry;
      return matchesQuery && matchesCountry;
    });
  }, [transactions, query, selectedCountry]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-blue-500">Payment intelligence</div>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">Transactions</h1>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
          Total flagged: {transactions.filter((transaction) => transaction.fraudStatus !== 'Legitimate').length}
        </div>
      </div>

      <div className="card-surface p-4">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950">
            <Search className="h-4 w-4 text-slate-400" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by ID, customer or merchant" className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400" />
          </div>
          <select value={selectedCountry} onChange={(event) => setSelectedCountry(event.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
            <option>All</option>
            <option>India</option>
            <option>USA</option>
            <option>UAE</option>
            <option>Germany</option>
            <option>UK</option>
            <option>Singapore</option>
            <option>Canada</option>
          </select>
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-medium">Transaction ID</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Merchant</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Country</th>
                <th className="px-4 py-3 font-medium">Risk</th>
                <th className="px-4 py-3 font-medium">Probability</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((transaction) => (
                <tr key={transaction.id} className="border-t border-slate-200 dark:border-slate-800">
                  <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-100">{transaction.id}</td>
                  <td className="px-4 py-3">{transaction.customerName}</td>
                  <td className="px-4 py-3">{transaction.merchantName}</td>
                  <td className="px-4 py-3">{formatCurrency(transaction.amount, transaction.currency)}</td>
                  <td className="px-4 py-3">{formatDate(transaction.date)}</td>
                  <td className="px-4 py-3">{transaction.country}</td>
                  <td className="px-4 py-3">{transaction.riskScore}</td>
                  <td className="px-4 py-3">{(transaction.fraudProbability * 100).toFixed(0)}%</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-red-500/10 px-2 py-1 text-xs text-red-500">{transaction.fraudStatus}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Link to={`/transactions/${transaction.id}`} className="text-blue-500 hover:text-blue-400">View</Link>
                      <Link to={`/investigations/${transaction.id}`} className="text-cyan-500 hover:text-cyan-400">Investigate</Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TransactionsPage;
