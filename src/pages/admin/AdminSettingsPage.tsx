import { useEffect, useState } from 'react';
import { Database, KeyRound, Save, ShieldCheck } from 'lucide-react';
import { changeAdminPassword, fetchAdminSettings, updateAdminSettings } from '../../services/api/adminApi';
import { extractApiError } from '../../services/api/client';
import type { PlatformSettings, User } from '../../types';

const AdminSettingsPage = () => {
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [admin, setAdmin] = useState<User | null>(null);
  const [storageMode, setStorageMode] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    fetchAdminSettings()
      .then((res) => {
        setSettings(res.settings);
        setAdmin(res.admin);
        setStorageMode(res.storage_mode);
      })
      .catch((err) => setError(extractApiError(err, 'Failed to load settings.')));
  }, []);

  const handleSaveSettings = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!settings) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const updated = await updateAdminSettings(settings);
      setSettings(updated);
      setNotice('Platform governance settings updated.');
    } catch (err) {
      setError(extractApiError(err, 'Failed to save settings.'));
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    setSaving(true);
    try {
      const msg = await changeAdminPassword(currentPassword, newPassword);
      setNotice(msg);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(extractApiError(err, 'Failed to update admin password.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-400">
          Platform Configuration
        </div>
        <h1 className="mt-1.5 text-3xl font-semibold text-white">Settings</h1>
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

      <div className="grid gap-6 xl:grid-cols-2">
        <form onSubmit={handleSaveSettings} className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/75 p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <ShieldCheck className="h-5 w-5 text-cyan-400" /> Security &amp; Access Controls
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300">
              <Database className="h-3.5 w-3.5" /> DB: {storageMode || 'active'}
            </span>
          </div>

          {settings && (
            <div className="space-y-4">
              <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-sm">
                <div>
                  <div className="font-medium text-white">Allow Analyst Access Requests</div>
                  <div className="text-xs text-slate-400">Allow users on /signup to submit pending analyst access requests</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.allow_analyst_access_requests}
                  onChange={(e) => setSettings({ ...settings, allow_analyst_access_requests: e.target.checked })}
                  className="h-4 w-4 accent-cyan-400"
                />
              </label>

              <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-sm">
                <div>
                  <div className="font-medium text-white">Require Admin Approval</div>
                  <div className="text-xs text-slate-400">Hold self-requested analyst signups in PENDING queue until reviewed</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.require_admin_approval}
                  onChange={(e) => setSettings({ ...settings, require_admin_approval: e.target.checked })}
                  className="h-4 w-4 accent-cyan-400"
                />
              </label>

              <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-sm">
                <div>
                  <div className="font-medium text-white">Enforce Organization Data Isolation</div>
                  <div className="text-xs text-slate-400">Restrict analysts strictly to their assigned organization_id datasets</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.enforce_org_isolation}
                  onChange={(e) => setSettings({ ...settings, enforce_org_isolation: e.target.checked })}
                  className="h-4 w-4 accent-cyan-400"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="text-xs text-slate-400">Session Timeout (hrs)</label>
                  <input
                    type="number"
                    min={1}
                    max={168}
                    value={settings.session_timeout_hours}
                    onChange={(e) => setSettings({ ...settings, session_timeout_hours: Number(e.target.value) })}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Min Password Length</label>
                  <input
                    type="number"
                    min={6}
                    max={64}
                    value={settings.min_password_length}
                    onChange={(e) => setSettings({ ...settings, min_password_length: Number(e.target.value) })}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Audit Retention (days)</label>
                  <input
                    type="number"
                    min={30}
                    max={3650}
                    value={settings.audit_retention_days}
                    onChange={(e) => setSettings({ ...settings, audit_retention_days: Number(e.target.value) })}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 disabled:opacity-60"
              >
                <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Platform Settings'}
              </button>
            </div>
          )}
        </form>

        <form onSubmit={handleChangePassword} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <KeyRound className="h-5 w-5 text-cyan-400" /> Administrator Credentials
          </h2>
          {admin && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-sm">
              <div className="font-medium text-white">{admin.name}</div>
              <div className="text-xs text-slate-400">{admin.email} · Role: {admin.role}</div>
            </div>
          )}
          <div>
            <label className="text-xs text-slate-400">Current Password</label>
            <input
              required
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400">New Password</label>
            <input
              required
              type="password"
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400">Confirm New Password</label>
            <input
              required
              type="password"
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-5 py-2.5 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-60"
          >
            Update Admin Password
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminSettingsPage;
