import { ArrowLeft, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient, { extractApiError } from '../../services/api/client';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Enter your registered email address.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await apiClient.post<{ status: string; reset_token?: string }>('/api/auth/forgot-password', {
        email: email.trim(),
      });
      if (data.reset_token) {
        setResetToken(data.reset_token);
      }
      setSubmitted(true);
    } catch (err) {
      setError(extractApiError(err, 'Unable to initiate password reset.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/40">
        <Link to="/login" className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300"><ArrowLeft className="h-4 w-4" /> Back to login</Link>
        <h2 className="mt-6 text-3xl font-semibold text-white">Forgot password</h2>
        <p className="mt-2 text-sm text-slate-400">Enter the email associated with your FinGuard AI account.</p>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Email</label>
              <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950 px-3 py-3">
                <Mail className="h-4 w-4 text-slate-400" />
                <input value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500" placeholder="name@company.com" />
              </div>
            </div>
            {error && <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</div>}
            <button type="submit" disabled={loading} className="w-full rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:opacity-90 disabled:opacity-60">
              {loading ? 'Sending...' : 'Send reset link'}
            </button>
          </form>
        ) : (
          <div className="mt-6 space-y-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-sm text-emerald-100">
            <div>If <span className="font-semibold">{email}</span> is registered, a secure password reset token has been generated.</div>
            {resetToken && (
              <div className="rounded-xl border border-cyan-500/30 bg-slate-950/80 p-3 text-xs text-cyan-200">
                <div className="text-slate-400">Reset token (local dev mode):</div>
                <div className="mt-1 break-all font-mono">{resetToken}</div>
                <Link to={`/reset-password?token=${encodeURIComponent(resetToken)}`} className="mt-2 inline-flex font-medium text-cyan-400 hover:underline">
                  Continue to reset password →
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
