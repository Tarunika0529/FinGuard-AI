import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('analyst@finguard.ai');
  const [password, setPassword] = useState('password123');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Email and password are required.');
      return;
    }

    setLoading(true);
    const success = await login(email, password, rememberMe);
    setLoading(false);

    if (!success) {
      setError('Invalid credentials. Please try again.');
      return;
    }

    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/75 shadow-2xl shadow-blue-950/30 backdrop-blur-xl lg:grid-cols-2">
        <div className="hidden bg-gradient-to-br from-blue-600 via-cyan-500 to-sky-800 p-10 lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.22em] text-cyan-100">Secure intelligence</div>
            <h1 className="mt-8 text-4xl font-semibold leading-tight text-white">FinGuard AI</h1>
            <p className="mt-4 max-w-md text-sm text-cyan-50/80">GraphRAG-based financial fraud intelligence platform for modern fraud investigation teams.</p>
          </div>

          <div className="grid gap-4 text-sm text-cyan-50/80">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">MongoDB and Neo4j signal layer for transaction, account, and network discovery.</div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">Explainability engine surfaces risk factors and AI reasoning for investigators.</div>
          </div>
        </div>

        <div className="p-8 sm:p-10">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Access portal</div>
              <h2 className="mt-2 text-3xl font-semibold text-white">Login</h2>
            </div>
            <div className="rounded-xl bg-blue-500/10 p-2 text-blue-400"><LockKeyhole className="h-5 w-5" /></div>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Email</label>
              <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-3">
                <Mail className="h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  placeholder="analyst@finguard.ai"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Password</label>
              <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-3">
                <LockKeyhole className="h-4 w-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
                />
                <button type="button" onClick={() => setShowPassword((value) => !value)} className="text-slate-400 hover:text-slate-200">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm text-slate-400">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} className="h-4 w-4 rounded border-slate-600 bg-slate-900" />
                Remember me
              </label>
              <Link to="/forgot-password" className="text-blue-400 hover:text-blue-300">Forgot password?</Link>
            </div>

            {error && <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</div>}

            <button
              type="submit"
              disabled={loading}
              className="mt-4 w-full rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>

          <div className="mt-8 flex items-center justify-between border-t border-slate-800 pt-5 text-sm text-slate-400">
            <span>Need an account?</span>
            <Link to="/signup" className="font-medium text-blue-400 hover:text-blue-300">Sign up</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
