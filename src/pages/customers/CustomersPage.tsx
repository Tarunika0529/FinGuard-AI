import { Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchOrgCustomers } from '../../services/api/analystApi';
import type { Customer } from '../../types';

const CustomersPage = () => {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [customers, setCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    fetchOrgCustomers()
      .then(setCustomers)
      .catch(() => setCustomers([]));
  }, []);

  const filtered = useMemo(() => {
    return customers.filter((customer) => {
      const matchesQuery = !query || `${customer.id} ${customer.name} ${customer.country}`.toLowerCase().includes(query.toLowerCase());
      const matchesStatus = status === 'All' || customer.status === status;
      return matchesQuery && matchesStatus;
    });
  }, [customers, query, status]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-blue-500">Customer intelligence</div>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">Customers</h1>
        </div>
      </div>

      <div className="card-surface p-4">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950">
            <Search className="h-4 w-4 text-slate-400" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search customer or ID" className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400" />
          </div>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
            <option>All</option>
            <option>Active</option>
            <option>Monitoring</option>
            <option>Blocked</option>
          </select>
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-medium">Customer ID</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Country</th>
                <th className="px-4 py-3 font-medium">Accounts</th>
                <th className="px-4 py-3 font-medium">Risk score</th>
                <th className="px-4 py-3 font-medium">Fraud cases</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Last activity</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((customer) => (
                <tr key={customer.id} className="border-t border-slate-200 dark:border-slate-800">
                  <td className="px-4 py-3 font-medium text-blue-500"><Link to={`/customers/${customer.id}`}>{customer.id}</Link></td>
                  <td className="px-4 py-3">{customer.name}</td>
                  <td className="px-4 py-3">{customer.country}</td>
                  <td className="px-4 py-3">{customer.accountCount}</td>
                  <td className="px-4 py-3">{customer.riskScore}</td>
                  <td className="px-4 py-3">{customer.fraudCases}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-blue-500/10 px-2 py-1 text-xs text-blue-500">{customer.status}</span></td>
                  <td className="px-4 py-3">{new Date(customer.lastActivity).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CustomersPage;
