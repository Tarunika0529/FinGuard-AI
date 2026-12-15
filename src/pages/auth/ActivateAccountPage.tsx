import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import apiClient, { extractApiError } from '../../services/api/client';

const ActivateAccountPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [checking, setChecking] = useState(true);
  const [tokenError, setTokenError] = useState('');
  const [accountInfo, setAccountInfo] = useState<{
    name: string;
    email: string;
    organization_id: string;
    organization_name: string;
  } | null>(null);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    if (!token) {
      setTokenError('Missing activation token in link.');
      setChecking(false);
      return;
    }
    apiClient
      .get('/api/auth/activate-account', { params: { token } })
      .then(({ data }) => {
        setAccountInfo(data);
        setTokenError('');
      })
      .catch((err) => {
        setTokenError(extractApiError(err, 'Invalid or expired activation link.'));
      })
      .finally(() => setChecking(false));
  }, [token]);

  const handleActivate = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitError('');
    if (password.length < 6) {
      setSubmitError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setSubmitError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await apiClient.post('/api/auth/activate-account', { token, password });
      setActivated(true);
    } catch (err) {
      setSubmitError(extractApiError(err, 'Unable to activate your account.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#020817] px-4 py-10 text-slate-100">
      <div className="w-full max-w-md rounded-3xl border border-cyan-500/20 bg-slate-900/85 p-8 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-cyan-500/15 p-2.5 text-cyan-400">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-400">
              FinGuard AI Analyst Onboarding
            </div>
            <h1 className="mt-1 text-2xl font-semibold text-white">Activate Your Account</h1>
          </div>
        </div>

        {checking ? (
          <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-400">
            Validating activation link...
          </div>
        ) : tokenError ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-red-500/35 bg-red-500/10 p-4 text-sm text-red-200">
              {tokenError}
            </div>
            <Link to="/login" className="inline-flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300">
              <ShieldCheck className="h-4 w-4" /> Go to Login
            </Link>
          </div>
        ) : activated ? (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-sm text-emerald-100">
              <div className="flex items-center gap-2 font-semibold text-emerald-300">
                <CheckCircle2 className="h-5 w-5" /> Account Activated Successfully
              </div>
              <p className="mt-2 text-emerald-100/85">
                Welcome, <span className="font-semibold text-white">{accountInfo?.name}</span>! Your analyst access for{' '}
                <span className="font-semibold text-cyan-300">{accountInfo?.organization_name}</span> is ready.
              </p>
            </div>
            <Link
              to="/login"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-3 text-sm font-semibold text-white"
            >
              Sign in to FinGuard <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleActivate} className="mt-6 space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs">
              <div className="font-semibold text-white">{accountInfo?.name}</div>
              <div className="mt-0.5 text-slate-400">{accountInfo?.email}</div>
              <div className="mt-1.5 text-cyan-300">
                Organization: {accountInfo?.organization_name} ({accountInfo?.organization_id})
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300">Create Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300">Confirm Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
              />
            </div>

            {submitError && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
            >
              {submitting ? 'Activating Account...' : 'Activate Account & Set Password'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ActivateAccountPage;
