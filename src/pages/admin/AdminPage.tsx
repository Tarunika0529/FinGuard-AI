import { ShieldAlert, Users, WalletCards } from 'lucide-react';
import { mockFraudRulesList, mockUsers } from '../../data/mockData';

const AdminPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-blue-500">Administrator controls</div>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">Admin Panel</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="card-surface p-5">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400"><Users className="h-5 w-5 text-blue-500" /> Active users</div>
          <div className="mt-4 text-3xl font-semibold text-slate-900 dark:text-white">{mockUsers.length}</div>
        </div>
        <div className="card-surface p-5">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400"><WalletCards className="h-5 w-5 text-cyan-500" /> Transactions processed</div>
          <div className="mt-4 text-3xl font-semibold text-slate-900 dark:text-white">2.84M</div>
        </div>
        <div className="card-surface p-5">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400"><ShieldAlert className="h-5 w-5 text-red-500" /> Fraud rings detected</div>
          <div className="mt-4 text-3xl font-semibold text-slate-900 dark:text-white">19</div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="card-surface p-5">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">User management</h3>
          <div className="mt-4 space-y-3">
            {mockUsers.map((user) => (
              <div key={user.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                <div>
                  <div className="font-medium text-slate-800 dark:text-slate-100">{user.fullName}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{user.role}</div>
                </div>
                <div className="text-right text-xs text-slate-500 dark:text-slate-400">
                  <div>{user.isActive ? 'Active' : 'Inactive'}</div>
                  <div>{user.email}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface p-5">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Fraud rules</h3>
          <div className="mt-4 space-y-3">
            {mockFraudRulesList.map((rule) => (
              <div key={rule.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="flex items-center justify-between gap-3">
                  <div className="font-medium text-slate-800 dark:text-slate-100">{rule.name}</div>
                  <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-[10px] uppercase tracking-[0.12em] text-emerald-500">{rule.status}</span>
                </div>
                <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">{rule.description}</div>
                <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">Threshold: {rule.threshold}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
