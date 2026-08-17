import { ArrowRight, CheckCircle2, ShieldCheck, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const SignupPage = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'Fraud Analyst' | 'Administrator'>('Fraud Analyst');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!fullName || !email || !password || !confirmPassword) {
      setError('Please complete all fields.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const success = await signup(fullName, email, password, role);
    setLoading(false);

    if (!success) {
      setError('Unable to create account.');
      return;
    }

    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
      <div className="w-full max-w-xl rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-blue-950/20">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <div className="text-sm uppercase tracking-[0.22em] text-slate-400">Create profile</div>
            <h2 className="mt-2 text-3xl font-semibold text-white">Sign up</h2>
          </div>
          <div className="rounded-xl bg-cyan-500/10 p-2 text-cyan-400"><UserRound className="h-5 w-5" /></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm text-slate-300">Full name</label>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none ring-0 placeholder:text-slate-500" placeholder="Jane Analyst" />
          </div>

          <div className="space-y-2">
            <label className="text-sm text-slate-300">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500" placeholder="you@company.com" />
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
            <label className="text-sm text-slate-300">Role</label>
            <select value={role} onChange={(e) => setRole(e.target.value as 'Fraud Analyst' | 'Administrator')} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none">
              <option>Fraud Analyst</option>
              <option>Administrator</option>
            </select>
          </div>

          {error && <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</div>}

          <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? 'Creating account...' : 'Create account'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-100">
          <div className="flex items-center gap-2 font-medium"><CheckCircle2 className="h-4 w-4" /> Access approved</div>
          <div className="mt-2 text-emerald-100/80">Institutional fraud investigation access is enabled for approved roles.</div>
        </div>

        <div className="mt-6 flex items-center justify-between text-sm text-slate-400">
          <span>Already a member?</span>
          <Link to="/login" className="inline-flex items-center gap-2 font-medium text-blue-400 hover:text-blue-300"><ShieldCheck className="h-4 w-4" /> Login</Link>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
