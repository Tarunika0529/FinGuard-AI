import { ArrowRight, Building2, CheckCircle2, ShieldCheck, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient, { extractApiError } from '../../services/api/client';

interface PublicOrg {
  organization_id: string;
  organization_name: string;
}

const SignupPage = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [organizationId, setOrganizationId] = useState('');
  const [reason, setReason] = useState('');
  const [organizations, setOrganizations] = useState<PublicOrg[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submittedMsg, setSubmittedMsg] = useState('');

  useEffect(() => {
    apiClient
      .get<{ organizations: PublicOrg[] }>('/api/auth/organizations/public')
      .then(({ data }) => {
        setOrganizations(data.organizations);
        if (data.organizations.length > 0) {
          setOrganizationId(data.organizations[0].organization_id);
        }
      })
      .catch(() => {
        setOrganizations([]);
      });
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (!fullName.trim() || !email.trim() || !password || !confirmPassword || !organizationId) {
      setError('Please complete all required fields.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await apiClient.post<{ message: string }>('/api/auth/request-access', {
        name: fullName.trim(),
        email: email.trim(),
        password,
        organization_id: organizationId,
        reason: reason.trim(),
      });
      setSubmittedMsg(data.message || 'Your Fraud Analyst access request is pending administrator approval.');
    } catch (err) {
      setError(extractApiError(err, 'Unable to submit analyst access request.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
      <div className="w-full max-w-xl rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-blue-950/20">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <div className="text-sm uppercase tracking-[0.22em] text-cyan-400">Fraud Analyst Access</div>
            <h2 className="mt-2 text-3xl font-semibold text-white">Request Access</h2>
          </div>
          <div className="rounded-xl bg-cyan-500/10 p-2 text-cyan-400"><UserRound className="h-5 w-5" /></div>
        </div>

        {submittedMsg ? (
          <div className="space-y-5">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-sm text-emerald-100">
              <div className="flex items-center gap-2 text-base font-semibold"><CheckCircle2 className="h-5 w-5 text-emerald-400" /> Access request submitted</div>
              <p className="mt-2 text-emerald-100/85">{submittedMsg}</p>
            </div>
            <Link to="/login" className="inline-flex items-center gap-2 text-sm font-medium text-cyan-400 hover:text-cyan-300">
              <ShieldCheck className="h-4 w-4" /> Return to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Full name</label>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500" placeholder="Jane Analyst" />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Work email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500" placeholder="you@organization.com" />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-slate-300"><Building2 className="h-4 w-4 text-cyan-400" /> Organization</label>
              <select value={organizationId} onChange={(e) => setOrganizationId(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none">
                {organizations.length === 0 && <option value="">No active organizations available</option>}
                {organizations.map((org) => (
                  <option key={org.organization_id} value={org.organization_id}>
                    {org.organization_name} ({org.organization_id})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm text-slate-300">Password</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500" placeholder="••••••••" />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-slate-300">Confirm password</label>
                <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500" placeholder="••••••••" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300">Access justification (optional)</label>
              <input value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500" placeholder="Fraud operations team desk" />
            </div>

            {error && <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</div>}

            <button type="submit" disabled={loading || organizations.length === 0} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? 'Submitting request...' : 'Submit Analyst Access Request'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        <div className="mt-6 flex items-center justify-between text-sm text-slate-400">
          <span>Already have approved access?</span>
          <Link to="/login" className="inline-flex items-center gap-2 font-medium text-blue-400 hover:text-blue-300"><ShieldCheck className="h-4 w-4" /> Login</Link>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
