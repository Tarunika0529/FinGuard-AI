import { useEffect, useState } from 'react';
import { ArrowRight, Eye, EyeOff, Fingerprint, KeyRound, LoaderCircle, Mail, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import FinancialIntelligenceScene from './FinancialIntelligenceScene';
import './LoginPage.css';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, user } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [identifierError, setIdentifierError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIdentifierError('');
    setPasswordError('');
    setFormError('');

    const trimmedIdentifier = identifier.trim();
    let hasValidationError = false;
    if (!trimmedIdentifier) {
      setIdentifierError('Enter your email address or account ID.');
      hasValidationError = true;
    }

    if (!password) {
      setPasswordError('Enter your password.');
      hasValidationError = true;
    }

    if (hasValidationError) {
      return;
    }

    if (trimmedIdentifier.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedIdentifier)) {
      setIdentifierError('Enter a valid email address or account ID.');
      return;
    }

    setLoading(true);
    try {
      const result = await login(trimmedIdentifier, password, rememberMe);
      if (!result.ok || !result.user) {
        setFormError(result.error || 'Those sign-in details weren’t recognized. Check them and try again.');
        return;
      }

      navigate(result.user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard', { replace: true });
    } catch {
      setFormError('We couldn’t sign you in right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <div className="login-orbit login-orbit--one" aria-hidden="true" />
      <div className="login-orbit login-orbit--two" aria-hidden="true" />

      <section className="login-shell" aria-label="FinGuard AI sign in">
        <div className="login-visual">
          <div className="visual-topline">
            <Link to="/login" className="brand-lockup" aria-label="FinGuard AI home">
              <span className="brand-mark"><ShieldCheck size={20} strokeWidth={2.2} /></span>
              <span className="brand-copy">
                <span className="brand-name">FinGuard<span>AI</span></span>
                <span className="brand-tagline">Detect. Investigate. Explain.</span>
              </span>
            </Link>
            <span className="visual-status"><span /> INTELLIGENCE NETWORK ACTIVE</span>
          </div>

          <div className="visual-copy">
            <span className="eyebrow"><span className="eyebrow-line" /> FINANCIAL INTELLIGENCE, CONNECTED</span>
            <h1>See the whole<br /><span>financial picture.</span></h1>
            <p>Every transaction tells a story. Follow the signals, connect the entities, find what others miss.</p>
          </div>

          <FinancialIntelligenceScene />

          <div className="visual-bottomline">
            <div className="network-live"><span className="live-dot" /> LIVE NETWORK ANALYSIS</div>
            <div className="visual-caption">TRUST, BUILT ON CONTEXT <span>—</span> 01 / 04</div>
          </div>
        </div>

        <div className="login-panel">
          <div className="mobile-brand">
            <span className="brand-mark"><ShieldCheck size={19} strokeWidth={2.2} /></span>
            <span className="brand-copy">
              <span className="brand-name">FinGuard<span>AI</span></span>
              <span className="brand-tagline">Detect. Investigate. Explain.</span>
            </span>
          </div>

          <div className="login-content">
            <div className="login-intro">
              <div className="login-kicker"><span className="kicker-spark">✳</span> YOUR INTELLIGENCE CENTER</div>
              <h2>Welcome back<span>.</span></h2>
              <p>Sign in to your Financial Intelligence Center</p>
            </div>

            <form className="login-form" onSubmit={handleSubmit} noValidate>
              <div className="form-field">
                <label htmlFor="login-identifier">Email address or account ID</label>
                <div className={`input-shell${identifierError ? ' input-shell--error' : ''}`}>
                  <Mail className="input-icon" size={18} strokeWidth={1.8} aria-hidden="true" />
                  <input
                    id="login-identifier"
                    name="identifier"
                    type="text"
                    autoComplete="username"
                    placeholder="name@company.com"
                    value={identifier}
                    onChange={(event) => {
                      setIdentifier(event.target.value);
                      setIdentifierError('');
                      setFormError('');
                    }}
                    aria-invalid={Boolean(identifierError)}
                    aria-describedby={identifierError ? 'identifier-error' : undefined}
                    required
                  />
                </div>
                {identifierError && <p className="field-error" id="identifier-error" role="alert">{identifierError}</p>}
              </div>

              <div className="form-field">
                <div className="field-heading">
                  <label htmlFor="login-password">Password</label>
                  <Link to="/forgot-password" className="forgot-link">Forgot password?</Link>
                </div>
                <div className={`input-shell${passwordError ? ' input-shell--error' : ''}`}>
                  <KeyRound className="input-icon" size={18} strokeWidth={1.8} aria-hidden="true" />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setPasswordError('');
                      setFormError('');
                    }}
                    aria-invalid={Boolean(passwordError)}
                    aria-describedby={passwordError ? 'password-error' : undefined}
                    required
                  />
                  <button
                    className="password-toggle"
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {passwordError && <p className="field-error" id="password-error" role="alert">{passwordError}</p>}
              </div>

              <label className="remember-option">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                />
                <span className="custom-checkbox" aria-hidden="true" />
                <span>Remember me</span>
              </label>

              {formError && <p className="login-error" role="alert">{formError}</p>}

              <button className="login-submit" type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <LoaderCircle className="button-spinner" size={18} aria-hidden="true" />
                    <span>Signing in securely</span>
                  </>
                ) : (
                  <>
                    <span>Sign in</span>
                    <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            <nav className="login-page-links" aria-label="More FinGuard AI pages">
              <Link to="/">Back to homepage</Link>
              <span aria-hidden="true" />
              <Link to="/signup">Sign up</Link>
            </nav>

            <div className="login-assurance">
              <span className="assurance-icon"><Fingerprint size={16} /></span>
              <span>Your session is protected with secure access controls.</span>
            </div>
          </div>

          <footer className="login-footer">
            <span>Powered by <strong>FinGuard AI</strong></span>
            <span className="footer-divider" />
            <span>Intelligent Financial Protection</span>
          </footer>
        </div>
      </section>
    </main>
  );
};

export default LoginPage;