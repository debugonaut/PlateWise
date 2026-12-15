import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2, Check, ScanLine, ChefHat, Bookmark } from 'lucide-react';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const DEMO_EMAIL = 'demo@platewise.app';
const DEMO_PASSWORD = 'platewise123';

const BENEFITS = [
  { icon: ScanLine, title: 'Scan any kitchen photo', copy: 'Turn a fridge or counter photo into an ingredient list.' },
  { icon: ChefHat, title: 'Cook with what you have', copy: 'Recipes and substitutions built around your pantry.' },
  { icon: Bookmark, title: 'Keep your own recipe vault', copy: 'Saved dishes stay in your account, stored in MongoDB.' },
];

export default function AuthPage({ mode = 'login', onSwitchMode, onBack, onSuccess }) {
  const isSignup = mode === 'signup';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  // Clear old errors when switching between Sign in and Create account.
  useEffect(() => {
    setErrors({});
    setFormError('');
  }, [mode]);

  const fillDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setErrors({});
    setFormError('');
  };

  const validate = () => {
    const next = {};
    if (!email.trim()) next.email = 'Email is required.';
    else if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Password is required.';
    else if (isSignup && password.length < 8) next.password = 'Use at least 8 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const endpoint = isSignup ? '/api/auth/register' : '/api/auth/login';
      const body = isSignup
        ? { name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      let json = {};
      try {
        json = await res.json();
      } catch {
        json = {};
      }
      if (!res.ok || !json.success) {
        setFormError(json.error || 'Something went wrong. Please try again.');
        return;
      }
      onSuccess({ token: json.token, user: json.user });
    } catch (err) {
      console.error('Auth request failed:', err);
      setFormError('Could not reach the server. Check that the backend is running and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pw-root flex min-h-screen items-center justify-center px-4 py-10 sm:py-14">
      <div className="grid w-full max-w-5xl overflow-hidden pw-frame md:grid-cols-[1.05fr_0.95fr]">
        {/* Form side */}
        <div className="p-6 sm:p-10">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium pw-muted hover:opacity-70"
          >
            <ArrowLeft size={14} />
            Back to home
          </button>

          <div className="mt-8">
            <span className="pw-tag" style={{ color: 'var(--accent)' }}>
              {isSignup ? 'Create your account' : 'Welcome back'}
            </span>
            <h1 className="mt-2.5 text-[clamp(1.7rem,3.4vw,2.3rem)] font-bold leading-[1.08] tracking-[-0.03em]">
              {isSignup ? 'Start cooking what you have.' : 'Sign in to PlateWise.'}
            </h1>
            <p className="mt-2 max-w-[44ch] text-[13px] leading-relaxed pw-muted">
              {isSignup
                ? 'Use your email and a password of at least 8 characters.'
                : 'Enter the email and password you signed up with.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
            {isSignup && (
              <div>
                <label htmlFor="auth-name" className="pw-tag pw-muted mb-1.5 block">
                  Name (optional)
                </label>
                <input
                  id="auth-name"
                  type="text"
                  className="pw-input"
                  placeholder="Aadesh"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  maxLength={60}
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="pw-tag pw-muted mb-1.5 block">
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                className="pw-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                aria-invalid={errors.email ? 'true' : 'false'}
                autoComplete="email"
                required
              />
              {errors.email && (
                <p className="mt-1.5 text-[12px]" style={{ color: 'var(--error)' }}>
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="auth-password" className="pw-tag pw-muted mb-1.5 block">
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  className="pw-input !pr-11"
                  placeholder={isSignup ? 'At least 8 characters' : 'Your password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                  }}
                  aria-invalid={errors.password ? 'true' : 'false'}
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 pw-muted hover:opacity-70"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-[12px]" style={{ color: 'var(--error)' }}>
                  {errors.password}
                </p>
              )}
              {isSignup && !errors.password && (
                <p className="mt-1.5 text-[11.5px] pw-muted">Minimum 8 characters.</p>
              )}
            </div>

            {!isSignup && (
              <div
                className="flex flex-col gap-2 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between"
                style={{ borderColor: 'var(--line-strong)', background: 'var(--surface-2)' }}
              >
                <div className="text-[12px] leading-snug">
                  <span className="pw-tag" style={{ color: 'var(--accent)' }}>
                    Demo login
                  </span>
                  <p className="pw-num mt-1" style={{ color: 'var(--fg)' }}>
                    {DEMO_EMAIL}
                  </p>
                  <p className="pw-num pw-muted">{DEMO_PASSWORD}</p>
                </div>
                <button
                  type="button"
                  onClick={fillDemo}
                  className="pw-btn pw-btn-secondary !h-9 shrink-0 !px-3.5"
                >
                  Fill demo login
                </button>
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="rounded-xl border px-3.5 py-3 text-[12.5px]"
                style={{ borderColor: 'var(--error)', color: 'var(--error)', background: 'var(--error-soft)' }}
              >
                {formError}
              </div>
            )}

            <button type="submit" disabled={loading} className="pw-btn pw-btn-primary w-full !h-12">
              {loading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  {isSignup ? 'Creating account...' : 'Signing in...'}
                </>
              ) : (
                <>
                  {isSignup ? 'Create account' : 'Sign in'}
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-[12.5px] pw-muted">
            {isSignup ? 'Already have an account?' : 'New to PlateWise?'}{' '}
            <button
              type="button"
              className="pw-link"
              onClick={() => onSwitchMode(isSignup ? 'login' : 'signup')}
            >
              {isSignup ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </div>

        {/* Brand side */}
        <div
          className="relative hidden flex-col justify-between overflow-hidden border-l p-10 md:flex"
          style={{ borderColor: 'var(--line)', background: 'var(--surface-2)' }}
        >
          <div
            aria-hidden
            className="pw-display pointer-events-none absolute -right-4 -top-4 select-none text-[7rem] leading-none opacity-[0.06]"
          >
            PW
          </div>

          <div className="relative">
            <div className="flex items-center gap-2.5">
              <span
                className="grid size-8 place-items-center rounded-lg text-[11px] font-bold"
                style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                PW
              </span>
              <span className="text-[15px] font-bold tracking-tight">PlateWise</span>
            </div>
            <p className="pw-display mt-10 text-[2.4rem]">
              Cook what
              <br />
              you <span style={{ color: 'var(--accent)' }}>already</span>
              <br />
              have.
            </p>
          </div>

          <ul className="relative mt-10 space-y-4">
            {BENEFITS.map(({ icon: Icon, title, copy }) => (
              <li key={title} className="pw-card pw-hard-sm flex items-start gap-3 p-3.5">
                <span
                  className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg"
                  style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  <Icon size={15} strokeWidth={1.75} />
                </span>
                <div>
                  <p className="text-[13px] font-bold tracking-tight">{title}</p>
                  <p className="mt-0.5 text-[12px] leading-snug pw-muted">{copy}</p>
                </div>
              </li>
            ))}
          </ul>

          <p className="relative mt-8 text-[11.5px] pw-muted">
            Your recipes are private to your account.
          </p>
        </div>
      </div>
    </div>
  );
}
