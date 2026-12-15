import { CheckCircle2, KeyRound } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import apiClient, { extractApiError } from '../../services/api/client';

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (!token.trim() || !password || !confirmPassword) {
      setError('Please enter your reset token and new password.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await apiClient.post('/api/auth/reset-password', {
        token: token.trim(),
        new_password: password,
      });
      setSubmitted(true);
    } catch (err) {
      setError(extractApiError(err, 'Unable to reset password.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/40">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-500/10 p-2 text-violet-400"><KeyRound className="h-5 w-5" /></div>
          <h2 className="text-3xl font-semibold text-white">Reset password</h2>
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Reset token</label>
              <input value={token} onChange={(e) => setToken(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500" placeholder="Paste reset token" />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-slate-300">New password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500" placeholder="New password" />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Confirm password</label>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500" placeholder="Confirm password" />
            </div>
            {error && <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</div>}
            <button type="submit" disabled={loading} className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-90 disabled:opacity-60">
              {loading ? 'Updating...' : 'Update password'}
            </button>
          </form>
        ) : (
          <div className="mt-6 space-y-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-sm text-emerald-100">
            <div className="flex items-center gap-2 font-medium"><CheckCircle2 className="h-4 w-4" /> Password reset successful.</div>
            <div>Sign in with your new credentials to continue monitoring suspicious financial activity.</div>
            <Link to="/login" className="inline-flex text-blue-300 hover:text-blue-200">Return to login</Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResetPasswordPage;
