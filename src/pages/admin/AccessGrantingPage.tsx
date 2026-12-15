import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock3,
  Eye,
  KeyRound,
  ShieldAlert,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import {
  approveAccessRequest,
  approveOrganization,
  fetchAccessOverview,
  fetchOrganizations,
  grantAnalystAccess,
  rejectAccessRequest,
  rejectOrganization,
  revokeAnalystAccess,
} from '../../services/api/adminApi';
import { extractApiError } from '../../services/api/client';
import type { AccessRequest, ActivityLog, Organization, User } from '../../types';

const AccessGrantingPage = () => {
  const [pendingOrganizations, setPendingOrganizations] = useState<Organization[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [analysts, setAnalysts] = useState<User[]>([]);
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [history, setHistory] = useState<ActivityLog[]>([]);
  const [orgSelection, setOrgSelection] = useState<Record<string, string>>({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Pending Organization Review & Rejection modals
  const [reviewOrg, setReviewOrg] = useState<Organization | null>(null);
  const [actionOrgId, setActionOrgId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Organization | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [rejectSubmitting, setRejectSubmitting] = useState(false);

  const loadAccess = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [accessData, pendingOrgList, orgList] = await Promise.all([
        fetchAccessOverview(),
        fetchOrganizations('', 'PENDING'),
        fetchOrganizations(),
      ]);
      setPendingOrganizations(pendingOrgList);
      setOrganizations(orgList);
      setAnalysts(accessData.analysts);
      setRequests(accessData.access_requests);
      setHistory(accessData.access_history);

      const initialMap: Record<string, string> = {};
      for (const a of accessData.analysts) {
        if (a.organization_id) initialMap[a.user_id] = a.organization_id;
      }
      for (const r of accessData.access_requests) {
        initialMap[r.request_id] = r.organization_id;
      }
      setOrgSelection(initialMap);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load access control data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAccess();
  }, [loadAccess]);

  const approvedOrganizations = useMemo(
    () => organizations.filter((org) => org.status === 'APPROVED' || org.status === 'ACTIVE'),
    [organizations],
  );

  const orgById = useMemo(() => {
    const map: Record<string, Organization> = {};
    for (const org of organizations) {
      map[org.organization_id] = org;
    }
    return map;
  }, [organizations]);

  const handleApproveOrganization = async (org: Organization) => {
    if (actionOrgId) return;
    setError('');
    setNotice('');
    setActionOrgId(org.organization_id);
    try {
      const res = await approveOrganization(org.organization_id);
      setNotice(res.message || `${org.organization_name} is now APPROVED.`);
      setReviewOrg(null);
      await loadAccess();
    } catch (err) {
      setError(extractApiError(err, 'Failed to approve organization registration.'));
    } finally {
      setActionOrgId(null);
    }
  };

  const openRejectModal = (org: Organization) => {
    setRejectTarget(org);
    setRejectReason('');
    setRejectError('');
  };

  const handleRejectOrganizationSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!rejectTarget || rejectSubmitting) return;
    const cleanedReason = rejectReason.trim();
    if (!cleanedReason) {
      setRejectError('Please provide a rejection reason before rejecting this organization.');
      return;
    }

    setRejectError('');
    setError('');
    setNotice('');
    setRejectSubmitting(true);
    try {
      const res = await rejectOrganization(rejectTarget.organization_id, cleanedReason);
      setNotice(res.message || `${rejectTarget.organization_name} has been REJECTED.`);
      setRejectTarget(null);
      setRejectReason('');
      setReviewOrg(null);
      await loadAccess();
    } catch (err) {
      setRejectError(extractApiError(err, 'Failed to reject organization registration.'));
    } finally {
      setRejectSubmitting(false);
    }
  };

  const handleGrant = async (analyst: User) => {
    setError('');
    setNotice('');
    try {
      const assignedOrg = orgSelection[analyst.user_id] || analyst.organization_id || undefined;
      await grantAnalystAccess(analyst.user_id, assignedOrg);
      setNotice(`Access granted to ${analyst.name}.`);
      await loadAccess();
    } catch (err) {
      setError(extractApiError(err, 'Failed to grant access.'));
    }
  };

  const handleRevoke = async (analyst: User) => {
    setError('');
    setNotice('');
    try {
      await revokeAnalystAccess(analyst.user_id, 'Revoked via Access Management console');
      setNotice(`Access revoked for ${analyst.name}.`);
      await loadAccess();
    } catch (err) {
      setError(extractApiError(err, 'Failed to revoke access.'));
    }
  };

  const handleApproveRequest = async (req: AccessRequest) => {
    setError('');
    setNotice('');
    try {
      await approveAccessRequest(req.request_id, orgSelection[req.request_id] || req.organization_id);
      setNotice(`Approved access request for ${req.name}.`);
      await loadAccess();
    } catch (err) {
      setError(extractApiError(err, 'Failed to approve access request.'));
    }
  };

  const handleRejectRequest = async (req: AccessRequest) => {
    setError('');
    setNotice('');
    try {
      await rejectAccessRequest(req.request_id, 'Rejected by administrator');
      setNotice(`Rejected access request for ${req.name}.`);
      await loadAccess();
    } catch (err) {
      setError(extractApiError(err, 'Failed to reject access request.'));
    }
  };

  const pendingRequests = requests.filter((r) => r.status === 'PENDING');

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-400">
          Authorization Control
        </div>
        <h1 className="mt-1.5 text-3xl font-semibold text-white">Access Management</h1>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-200" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200" role="status">
          {notice}
        </div>
      )}

      {/* 1. Pending Organization Approvals (NEW) */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <Building2 className="h-5 w-5 text-cyan-400" /> Pending Organization Approvals ({pendingOrganizations.length})
          </h2>
        </div>

        {loading && pendingOrganizations.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400">
            Loading pending organization registrations...
          </div>
        ) : pendingOrganizations.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400">
            No pending organization registrations awaiting review.
          </div>
        ) : (
          <div className="space-y-3">
            {pendingOrganizations.map((org) => {
              const isBusy = actionOrgId === org.organization_id;
              return (
                <div
                  key={org.organization_id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-amber-500/25 bg-slate-950/70 p-4 lg:flex-row lg:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-white">{org.organization_name}</span>
                      <span className="font-mono text-xs text-cyan-300">{org.organization_id}</span>
                      <span className="rounded-full border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                        {org.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                      <span>Type: <span className="text-slate-200">{org.organization_type || '—'}</span></span>
                      <span>Official Email: <span className="text-slate-200">{org.official_email}</span></span>
                      <span>
                        Registered: <span className="text-slate-200">{org.created_at ? new Date(org.created_at).toLocaleDateString() : '—'}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setReviewOrg(org)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-slate-800 disabled:opacity-50"
                    >
                      <Eye className="h-4 w-4" /> Review
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleApproveOrganization(org)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 px-3.5 py-2 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/40 hover:bg-emerald-500/30 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-4 w-4" /> {isBusy ? 'Approving...' : 'Approve'}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => openRejectModal(org)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-red-500/15 px-3.5 py-2 text-xs font-semibold text-red-300 ring-1 ring-red-500/35 hover:bg-red-500/25 disabled:opacity-50"
                    >
                      <XCircle className="h-4 w-4" /> Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Pending Access Requests (EXISTING) */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <KeyRound className="h-5 w-5 text-amber-400" /> Pending Access Requests ({pendingRequests.length})
          </h2>
        </div>

        {loading && requests.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400">
            Loading pending access requests...
          </div>
        ) : pendingRequests.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400">
            No pending access requests awaiting review.
          </div>
        ) : (
          <div className="space-y-3">
            {pendingRequests.map((req) => {
              const selectedOrgId = orgSelection[req.request_id] || req.organization_id;
              const selectedOrg = selectedOrgId ? orgById[selectedOrgId] : undefined;
              const showFallback = selectedOrg && !approvedOrganizations.some((o) => o.organization_id === selectedOrg.organization_id);

              return (
                <div
                  key={req.request_id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-amber-500/25 bg-slate-950/70 p-4 lg:flex-row lg:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{req.name}</span>
                      <span className="font-mono text-xs text-amber-300">{req.request_id}</span>
                    </div>
                    <div className="text-xs text-slate-400">{req.email}</div>
                    {req.reason && <div className="mt-1 text-xs text-slate-300">Reason: {req.reason}</div>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <select
                      value={selectedOrgId}
                      onChange={(e) => setOrgSelection({ ...orgSelection, [req.request_id]: e.target.value })}
                      className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white outline-none"
                    >
                      {showFallback && (
                        <option value={selectedOrg.organization_id} disabled>
                          {selectedOrg.organization_name} ({selectedOrg.status})
                        </option>
                      )}
                      {approvedOrganizations.map((org) => (
                        <option key={org.organization_id} value={org.organization_id}>
                          {org.organization_name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => void handleApproveRequest(req)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 px-3.5 py-2 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/40 hover:bg-emerald-500/30"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleRejectRequest(req)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-red-500/15 px-3.5 py-2 text-xs font-semibold text-red-300 ring-1 ring-red-500/35 hover:bg-red-500/25"
                    >
                      <XCircle className="h-4 w-4" /> Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Analyst Platform Access Matrix (EXISTING) */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75">
        <div className="border-b border-slate-800 px-5 py-4">
          <h2 className="text-lg font-semibold text-white">Analyst Platform Access Matrix</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3.5">Analyst</th>
                <th className="px-4 py-3.5">Assign Organization</th>
                <th className="px-4 py-3.5">Account Status</th>
                <th className="px-4 py-3.5">Access Status</th>
                <th className="px-4 py-3.5">Controls</th>
              </tr>
            </thead>
            <tbody>
              {loading && analysts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    Loading analyst access records...
                  </td>
                </tr>
              ) : analysts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    No Fraud Analyst accounts found.
                  </td>
                </tr>
              ) : (
                analysts.map((analyst) => {
                  const selectedOrgId = orgSelection[analyst.user_id] || analyst.organization_id || '';
                  const currentOrg = selectedOrgId ? orgById[selectedOrgId] : undefined;
                  const showUnapprovedCurrent =
                    currentOrg && !approvedOrganizations.some((org) => org.organization_id === currentOrg.organization_id);

                  return (
                    <tr key={analyst.user_id} className="border-t border-slate-800/80">
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-white">{analyst.name}</div>
                        <div className="text-xs text-slate-400">{analyst.email}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={selectedOrgId}
                          onChange={(e) => setOrgSelection({ ...orgSelection, [analyst.user_id]: e.target.value })}
                          className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white outline-none"
                        >
                          {showUnapprovedCurrent && (
                            <option value={currentOrg.organization_id} disabled>
                              {currentOrg.organization_name} ({currentOrg.organization_id}) — {currentOrg.status}
                            </option>
                          )}
                          {approvedOrganizations.map((org) => (
                            <option key={org.organization_id} value={org.organization_id}>
                              {org.organization_name} ({org.organization_id})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            analyst.status === 'ACTIVE'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : analyst.status === 'PENDING'
                                ? 'bg-amber-500/15 text-amber-300'
                                : 'bg-red-500/15 text-red-300'
                          }`}
                        >
                          {analyst.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            analyst.access_status === 'GRANTED'
                              ? 'bg-cyan-500/15 text-cyan-300'
                              : analyst.access_status === 'PENDING'
                                ? 'bg-amber-500/15 text-amber-300'
                                : 'bg-red-500/15 text-red-300'
                          }`}
                        >
                          {analyst.access_status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void handleGrant(analyst)}
                            className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-300 ring-1 ring-cyan-500/30 hover:bg-cyan-500/25"
                          >
                            <ShieldCheck className="h-3.5 w-3.5" /> Grant / Assign
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleRevoke(analyst)}
                            className="inline-flex items-center gap-1 rounded-lg bg-red-500/15 px-3 py-1.5 text-xs font-medium text-red-300 ring-1 ring-red-500/30 hover:bg-red-500/25"
                          >
                            <ShieldAlert className="h-3.5 w-3.5" /> Revoke
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Access Granting & Revocation History (EXISTING) */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <h2 className="mb-4 text-lg font-semibold text-white">Access Granting &amp; Revocation History</h2>
        {loading && history.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400">
            Loading access history...
          </div>
        ) : history.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400">
            No access history events recorded yet.
          </div>
        ) : (
          <div className="space-y-2.5">
            {history.map((log) => (
              <div
                key={log.log_id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm sm:flex-row sm:items-center"
              >
                <div>
                  <span className="mr-2 rounded bg-cyan-500/15 px-2 py-0.5 font-mono text-xs text-cyan-300">{log.action}</span>
                  <span className="text-slate-200">{log.description}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Clock3 className="h-3.5 w-3.5" />
                  {new Date(log.timestamp).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Organization Details Modal */}
      {reviewOrg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-cyan-500/25 bg-[#071126] p-6 text-slate-100 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="font-mono text-xs text-cyan-400">{reviewOrg.organization_id}</div>
                <h2 className="mt-1 text-2xl font-semibold text-white">{reviewOrg.organization_name}</h2>
              </div>
              <button
                type="button"
                aria-label="Close organization review"
                onClick={() => setReviewOrg(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-xs text-slate-400">Organization Type</div>
                <div className="mt-1 text-white">{reviewOrg.organization_type || '—'}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-xs text-slate-400">Registration / Incorporation Number</div>
                <div className="mt-1 text-white">{reviewOrg.registration_number || '—'}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-xs text-slate-400">Official Email &amp; Alternate Email</div>
                <div className="mt-1 text-white">{reviewOrg.official_email}</div>
                {reviewOrg.alternate_email && <div className="text-xs text-slate-400">{reviewOrg.alternate_email}</div>}
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-xs text-slate-400">Contact Person &amp; Phone</div>
                <div className="mt-1 text-white">{reviewOrg.contact_person || '—'}</div>
                <div className="text-xs text-slate-400">{reviewOrg.phone || '—'}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 sm:col-span-2">
                <div className="text-xs text-slate-400">Registered Business Address</div>
                <div className="mt-1 text-white">
                  {reviewOrg.address}
                  {[reviewOrg.city, reviewOrg.state, reviewOrg.country, reviewOrg.postal_code].filter(Boolean).length > 0 &&
                    ` — ${[reviewOrg.city, reviewOrg.state, reviewOrg.country, reviewOrg.postal_code].filter(Boolean).join(', ')}`}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-xs text-slate-400">Analysts Requested</div>
                <div className="mt-1 font-semibold text-cyan-300">{reviewOrg.requested_analysts ?? 1}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-xs text-slate-400">Registration Date &amp; Status</div>
                <div className="mt-1 text-white">
                  {reviewOrg.created_at ? new Date(reviewOrg.created_at).toLocaleString() : '—'}
                </div>
                <div className="mt-1 inline-block rounded-full border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                  {reviewOrg.status}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2.5 border-t border-slate-800 pt-4">
              {reviewOrg.status === 'PENDING' && (
                <>
                  <button
                    type="button"
                    disabled={actionOrgId === reviewOrg.organization_id}
                    onClick={() => openRejectModal(reviewOrg)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-red-500/20 px-4 py-2 text-xs font-semibold text-red-300 ring-1 ring-red-500/35 hover:bg-red-500/30 disabled:opacity-50"
                  >
                    <XCircle className="h-4 w-4" /> Reject
                  </button>
                  <button
                    type="button"
                    disabled={actionOrgId === reviewOrg.organization_id}
                    onClick={() => void handleApproveOrganization(reviewOrg)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:opacity-95 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {actionOrgId === reviewOrg.organization_id ? 'Approving...' : 'Approve'}
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setReviewOrg(null)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300 hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Organization Modal (requires rejection reason) */}
      {rejectTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-red-500/30 bg-[#071126] p-6 text-slate-100 shadow-2xl">
            <h2 className="text-lg font-semibold text-white">Reject {rejectTarget.organization_name}</h2>
            <p className="mt-1 text-xs text-slate-400">
              A rejection reason is required. It will be saved in the database and reflected in Organization Management.
            </p>
            <form onSubmit={handleRejectOrganizationSubmit} className="mt-4 space-y-4">
              {rejectError && (
                <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-3 py-2 text-xs text-red-200" role="alert">
                  {rejectError}
                </div>
              )}
              <div>
                <label htmlFor="org-rejection-reason" className="text-xs font-medium text-slate-300">
                  Rejection Reason *
                </label>
                <textarea
                  id="org-rejection-reason"
                  required
                  rows={4}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Enter rejection reason..."
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-red-400"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  disabled={rejectSubmitting}
                  onClick={() => {
                    setRejectTarget(null);
                    setRejectError('');
                  }}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={rejectSubmitting || !rejectReason.trim()}
                  className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-50"
                >
                  {rejectSubmitting ? 'Rejecting...' : 'Confirm Rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccessGrantingPage;
