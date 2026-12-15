import { useCallback, useEffect, useState } from 'react';
import { Building2, Edit3, Eye, Search, Users, X } from 'lucide-react';
import {
  fetchOrganizationDetail,
  fetchOrganizations,
  updateOrganization,
} from '../../services/api/adminApi';
import { extractApiError } from '../../services/api/client';
import type { OrgStatus, Organization, User } from '../../types';

interface OrgFormState {
  organization_name: string;
  organization_type: string;
  official_email: string;
  contact_person: string;
  phone: string;
  address: string;
}

const emptyForm: OrgFormState = {
  organization_name: '',
  organization_type: 'Private Limited Company',
  official_email: '',
  contact_person: '',
  phone: '',
  address: '',
};

const orgStatusBadge = (status: OrgStatus) => {
  if (status === 'APPROVED' || status === 'ACTIVE') return 'bg-emerald-500/15 text-emerald-300';
  if (status === 'PENDING') return 'bg-amber-500/15 text-amber-300';
  return 'bg-red-500/15 text-red-300';
};

const OrganizationsPage = () => {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<OrgFormState>(emptyForm);
  const [saving, setSaving] = useState(false);

  const [detailData, setDetailData] = useState<{ organization: Organization; analysts: User[] } | null>(null);

  const loadOrganizations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await fetchOrganizations(search, statusFilter);
      setOrganizations(list);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load organizations.'));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    void loadOrganizations();
  }, [loadOrganizations]);

  const openEditModal = (org: Organization) => {
    setForm({
      organization_name: org.organization_name,
      organization_type: org.organization_type || 'Private Limited Company',
      official_email: org.official_email,
      contact_person: org.contact_person,
      phone: org.phone,
      address: org.address,
    });
    setEditingId(org.organization_id);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingId) return;
    setSaving(true);
    setError('');
    try {
      await updateOrganization(editingId, {
        organization_name: form.organization_name,
        organization_type: form.organization_type,
        official_email: form.official_email,
        contact_person: form.contact_person,
        phone: form.phone,
        address: form.address,
      });
      setEditingId(null);
      await loadOrganizations();
    } catch (err) {
      setError(extractApiError(err, 'Failed to save organization.'));
    } finally {
      setSaving(false);
    }
  };

  const openDetailModal = async (orgId: string) => {
    try {
      const detail = await fetchOrganizationDetail(orgId);
      setDetailData(detail);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load organization details.'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-400">
          Tenant Directory
        </div>
        <h1 className="mt-1.5 text-3xl font-semibold text-white">Organization Management</h1>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Organization ID, name, email, or contact..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-slate-200 outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">PENDING</option>
            <option value="APPROVED">APPROVED</option>
            <option value="REJECTED">REJECTED</option>
            <option value="SUSPENDED">SUSPENDED</option>
            <option value="REVOKED">REVOKED</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3.5">Organization Name</th>
                <th className="px-4 py-3.5">Organization ID</th>
                <th className="px-4 py-3.5">Organization Type</th>
                <th className="px-4 py-3.5">Official Email</th>
                <th className="px-4 py-3.5">Registration Date</th>
                <th className="px-4 py-3.5">Number of Analysts</th>
                <th className="px-4 py-3.5">Organization Status</th>
                <th className="px-4 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!loading && organizations.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                    No matching organizations found.
                  </td>
                </tr>
              ) : (
                organizations.map((org) => (
                  <tr key={org.organization_id} className="border-t border-slate-800/80 hover:bg-slate-800/30">
                    <td className="px-4 py-3.5 font-medium text-white">{org.organization_name}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-cyan-300">{org.organization_id}</td>
                    <td className="px-4 py-3.5 text-slate-300">{org.organization_type || '—'}</td>
                    <td className="px-4 py-3.5 text-slate-300">{org.official_email}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-400">
                      {new Date(org.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3.5 text-slate-300">
                      {org.analyst_count ?? 0} active ({org.requested_analysts ?? 1} requested)
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${orgStatusBadge(org.status)}`}>
                        {org.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void openDetailModal(org.organization_id)}
                          className="rounded-lg border border-slate-700 p-1.5 text-cyan-300 hover:bg-slate-800"
                          title="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(org)}
                          className="rounded-lg border border-slate-700 p-1.5 text-blue-300 hover:bg-slate-800"
                          title="Edit organization"
                        >
                          <Edit3 className="h-4 w-4" />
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

      {editingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xl font-semibold text-white">
                <Building2 className="h-5 w-5 text-cyan-400" />
                {`Edit ${editingId}`}
              </h2>
              <button type="button" onClick={() => setEditingId(null)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-slate-300">Organization Name *</label>
                  <input
                    required
                    value={form.organization_name}
                    onChange={(e) => setForm({ ...form, organization_name: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-300">Official Email *</label>
                  <input
                    required
                    type="email"
                    value={form.official_email}
                    onChange={(e) => setForm({ ...form, official_email: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-slate-300">Contact Person *</label>
                  <input
                    required
                    value={form.contact_person}
                    onChange={(e) => setForm({ ...form, contact_person: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-300">Contact Number *</label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300">Address *</label>
                <input
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300">Organization Type</label>
                <input
                  value={form.organization_type}
                  onChange={(e) => setForm({ ...form, organization_type: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setEditingId(null)} className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60">
                  {saving ? 'Saving...' : 'Save Organization'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {detailData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-cyan-400">{detailData.organization.organization_id}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${orgStatusBadge(detailData.organization.status)}`}>
                    {detailData.organization.status}
                  </span>
                </div>
                <h2 className="mt-1 text-2xl font-semibold text-white">{detailData.organization.organization_name}</h2>
              </div>
              <button type="button" onClick={() => setDetailData(null)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {detailData.organization.rejection_reason && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
                <span className="font-semibold">Rejection Reason:</span> {detailData.organization.rejection_reason}
              </div>
            )}

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-sm">
                <div className="text-xs text-slate-400">Official Email</div>
                <div className="mt-1 text-white">{detailData.organization.official_email}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-sm">
                <div className="text-xs text-slate-400">Contact Person &amp; Phone</div>
                <div className="mt-1 text-white">{detailData.organization.contact_person} · {detailData.organization.phone}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-sm sm:col-span-2">
                <div className="text-xs text-slate-400">Address</div>
                <div className="mt-1 text-white">{detailData.organization.address}</div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-3">
              {[
                { label: 'Transactions', val: detailData.organization.usage?.transactions ?? 0 },
                { label: 'Customers', val: detailData.organization.usage?.customers ?? 0 },
                { label: 'Investigations', val: detailData.organization.usage?.investigations ?? 0 },
                { label: 'Alerts', val: detailData.organization.usage?.alerts ?? 0 },
              ].map((m) => (
                <div key={m.label} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-center">
                  <div className="text-xs text-slate-400">{m.label}</div>
                  <div className="mt-1 text-xl font-semibold text-cyan-300">{m.val}</div>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Users className="h-4 w-4 text-cyan-400" /> Associated Fraud Analysts ({detailData.analysts.length})
              </h3>
              <div className="mt-2 max-h-48 space-y-2 overflow-y-auto">
                {detailData.analysts.length === 0 ? (
                  <div className="rounded-xl border border-slate-800 p-3 text-xs text-slate-400">
                    No Fraud Analysts assigned to this organization yet.
                  </div>
                ) : (
                  detailData.analysts.map((analyst) => (
                    <div key={analyst.user_id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm">
                      <div>
                        <div className="font-medium text-white">{analyst.name}</div>
                        <div className="text-xs text-slate-400">{analyst.email}</div>
                      </div>
                      <span className={`rounded-full px-2 py-0.5 text-xs ${analyst.status === 'ACTIVE' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/15 text-red-300'}`}>
                        {analyst.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationsPage;
