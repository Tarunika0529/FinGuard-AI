import { CheckCircle2, KeyRound } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const ResetPasswordPage = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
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
              <label className="text-sm text-slate-300">New password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500" placeholder="New password" />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Confirm password</label>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500" placeholder="Confirm password" />
            </div>
            <button type="submit" className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-90">Update password</button>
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
