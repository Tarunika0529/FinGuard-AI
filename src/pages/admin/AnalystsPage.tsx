import { useCallback, useEffect, useState } from 'react';
import { Edit3, KeyRound, Plus, Power, Search, UserCheck, X } from 'lucide-react';
import {
  createAnalyst,
  fetchAnalysts,
  fetchOrganizations,
  resetAnalystPassword,
  updateAnalyst,
  updateAnalystStatus,
} from '../../services/api/adminApi';
import { extractApiError } from '../../services/api/client';
import type { Organization, User, UserStatus } from '../../types';

const AnalystsPage = () => {
  const [analysts, setAnalysts] = useState<User[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [search, setSearch] = useState('');
  const [orgFilter, setOrgFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [formMode, setFormMode] = useState<'create' | 'edit' | null>(null);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [organizationId, setOrganizationId] = useState('');
  const [status, setStatus] = useState<UserStatus>('ACTIVE');
  const [saving, setSaving] = useState(false);

  const [resetTarget, setResetTarget] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [analystList, orgList] = await Promise.all([
        fetchAnalysts(search, orgFilter, statusFilter),
        fetchOrganizations(),
      ]);
      setAnalysts(analystList);
      setOrganizations(orgList);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load Fraud Analysts.'));
    } finally {
      setLoading(false);
    }
  }, [search, orgFilter, statusFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openCreateModal = () => {
    const approved = organizations.filter((o) => o.status === 'APPROVED' || o.status === 'ACTIVE');
    setFormMode('create');
    setEditingUserId(null);
    setName('');
    setEmail('');
    setPassword('');
    setOrganizationId(approved[0]?.organization_id || '');
    setStatus('ACTIVE');
  };

  const openEditModal = (analyst: User) => {
    setFormMode('edit');
    setEditingUserId(analyst.user_id);
    setName(analyst.name);
    setEmail(analyst.email);
    setPassword('');
    setOrganizationId(analyst.organization_id || organizations[0]?.organization_id || '');
    setStatus(analyst.status);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      if (formMode === 'create') {
        await createAnalyst({
          name,
          email,
          password,
          organization_id: organizationId,
          status,
        });
        setNotice(`Created Fraud Analyst account for ${email}.`);
      } else if (formMode === 'edit' && editingUserId) {
        await updateAnalyst(editingUserId, {
          name,
          email,
          organization_id: organizationId,
          status,
        });
        setNotice(`Updated Fraud Analyst account for ${email}.`);
      }
      setFormMode(null);
      await loadData();
    } catch (err) {
      setError(extractApiError(err, 'Failed to save Fraud Analyst.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (analyst: User) => {
    const nextStatus: UserStatus = analyst.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    setError('');
    setNotice('');
    try {
      await updateAnalystStatus(analyst.user_id, nextStatus);
      setNotice(`${analyst.name} is now ${nextStatus}.`);
      await loadData();
    } catch (err) {
      setError(extractApiError(err, 'Failed to update analyst status.'));
    }
  };

  const handleResetPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!resetTarget) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const msg = await resetAnalystPassword(resetTarget.user_id, newPassword);
      setNotice(msg);
      setResetTarget(null);
      setNewPassword('');
    } catch (err) {
      setError(extractApiError(err, 'Failed to reset analyst password.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-400">
            Identity &amp; Accounts
          </div>
          <h1 className="mt-1.5 text-3xl font-semibold text-white">Analysts Management</h1>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Create Fraud Analyst
        </button>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_220px_180px]">
          <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search analysts by name or email..."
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
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
            <option value="REVOKED">REVOKED</option>
          </select>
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
                <th className="px-4 py-3.5">Analyst ID</th>
                <th className="px-4 py-3.5">Name &amp; Email</th>
                <th className="px-4 py-3.5">Organization</th>
                <th className="px-4 py-3.5">Account Status</th>
                <th className="px-4 py-3.5">Created Date</th>
                <th className="px-4 py-3.5">Last Login</th>
                <th className="px-4 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!loading && analysts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    No matching Fraud Analysts found.
                  </td>
                </tr>
              ) : (
                analysts.map((analyst) => (
                  <tr key={analyst.user_id} className="border-t border-slate-800/80 hover:bg-slate-800/30">
                    <td className="px-4 py-3.5 font-mono text-xs text-cyan-300">{analyst.user_id}</td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-white">{analyst.name}</div>
                      <div className="text-xs text-slate-400">{analyst.email}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="text-slate-200">{analyst.organization_name || analyst.organization_id}</div>
                      <div className="font-mono text-[11px] text-slate-500">{analyst.organization_id}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          analyst.status === 'ACTIVE'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : analyst.status === 'REVOKED'
                              ? 'bg-red-500/15 text-red-300'
                              : 'bg-slate-500/20 text-slate-300'
                        }`}
                      >
                        {analyst.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-400">
                      {analyst.created_at ? new Date(analyst.created_at).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-400">
                      {analyst.last_login ? new Date(analyst.last_login).toLocaleString() : 'Never logged in'}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(analyst)}
                          className="rounded-lg border border-slate-700 p-1.5 text-blue-300 hover:bg-slate-800"
                          title="Edit analyst"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setResetTarget(analyst);
                            setNewPassword('');
                          }}
                          className="rounded-lg border border-slate-700 p-1.5 text-cyan-300 hover:bg-slate-800"
                          title="Reset password"
                        >
                          <KeyRound className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleStatus(analyst)}
                          className={`rounded-lg border p-1.5 ${
                            analyst.status === 'ACTIVE'
                              ? 'border-amber-500/30 text-amber-300 hover:bg-amber-500/10'
                              : 'border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10'
                          }`}
                          title={analyst.status === 'ACTIVE' ? 'Deactivate account' : 'Activate account'}
                        >
                          <Power className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {formMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xl font-semibold text-white">
                <UserCheck className="h-5 w-5 text-cyan-400" />
                {formMode === 'create' ? 'Create Fraud Analyst Account' : 'Update Fraud Analyst'}
              </h2>
              <button type="button" onClick={() => setFormMode(null)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-300">Full Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300">Email *</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300">Assigned Organization *</label>
                <select
                  required
                  value={organizationId}
                  onChange={(e) => setOrganizationId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none"
                >
                  {organizations
                    .filter((org) => org.status === 'APPROVED' || org.status === 'ACTIVE')
                    .map((org) => (
                      <option key={org.organization_id} value={org.organization_id}>
                        {org.organization_name} ({org.organization_id})
                      </option>
                    ))}
                </select>
              </div>
              {formMode === 'create' && (
                <div>
                  <label className="text-xs font-medium text-slate-300">Initial Password *</label>
                  <input
                    required
                    type="password"
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none"
                  />
                </div>
              )}
              <div>
                <label className="text-xs font-medium text-slate-300">Account Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as UserStatus)}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setFormMode(null)} className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60">
                  {saving ? 'Saving...' : formMode === 'create' ? 'Create Account' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                <KeyRound className="h-5 w-5 text-cyan-400" /> Reset Password
              </h2>
              <button type="button" onClick={() => setResetTarget(null)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-slate-400">
              Set a new password for <span className="font-medium text-white">{resetTarget.name}</span> ({resetTarget.email}).
            </p>
            <form onSubmit={handleResetPassword} className="mt-4 space-y-4">
              <input
                required
                type="password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none"
              />
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setResetTarget(null)} className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
                  {saving ? 'Updating...' : 'Reset Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalystsPage;
