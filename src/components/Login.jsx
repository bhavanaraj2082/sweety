'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from './AuthProvider';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// ---------- VALIDATION RULES ----------
function validate({ email, password }) {
  const errors = {};
  const e = email.trim();

  if (!e) errors.email = 'Email is required.';
  else if (e.length > 255) errors.email = 'Email is too long.';
  else if (!EMAIL_RE.test(e)) errors.email = 'Please enter a valid email address.';

  if (!password) errors.password = 'Password is required.';
  else if (password.length > 72) errors.password = 'Password is too long.';

  return errors;
}

function EyeIcon({ open }) {
  return open ? (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a19.8 19.8 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A10.9 10.9 0 0 1 12 5c7 0 11 7 11 7a19.9 19.9 0 0 1-3.17 4.19" />
      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const { user, login } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) router.replace('/dashboard');
  }, [user, router]);

  const errors = validate(form);

const change = (e) => {
  const { name, value } = e.target;
  setServerError('');
  setForm({ ...form, [name]: value });
  setTouched({ ...touched, [name]: true }); // validate as the user types
};
  const blur = (e) => setTouched({ ...touched, [e.target.name]: true });

  // show a message only after the field was touched or the form was submitted
  const err = (field) => (touched[field] ? errors[field] : '');

  async function submit(e) {
    e.preventDefault();
    setTouched({ email: true, password: true });
    if (Object.keys(errors).length) return; // stop and show messages

    setBusy(true);
    setServerError('');
    try {
      const data = await api('/login', {
        method: 'POST',
        body: { email: form.email.trim(), password: form.password },
      });
      login(data.user);
      router.push('/dashboard');
    } catch (e2) {
      setServerError(e2.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h2>Welcome back</h2>
        <p className="muted">Log in to see your readings.</p>

        <form onSubmit={submit} noValidate>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={change}
            onBlur={blur}
            className={err('email') ? 'invalid' : ''}
            aria-invalid={!!err('email')}
            placeholder="you@example.com"
            maxLength={255}
            autoComplete="email"
          />
          {err('email') && <div className="field-error">{err('email')}</div>}

          <label htmlFor="password">Password</label>
          <div className="pw-wrap">
            <input
              id="password"
              name="password"
              type={showPw ? 'text' : 'password'}
              value={form.password}
              onChange={change}
              onBlur={blur}
              className={err('password') ? 'invalid' : ''}
              aria-invalid={!!err('password')}
              placeholder="Your password"
              maxLength={72}
              autoComplete="current-password"
            />
            <button
              type="button"
              className="pw-toggle"
              onClick={() => setShowPw(!showPw)}
              aria-label={showPw ? 'Hide password' : 'Show password'}
              title={showPw ? 'Hide password' : 'Show password'}
            >
              <EyeIcon open={showPw} />
            </button>
          </div>
          {err('password') && <div className="field-error">{err('password')}</div>}

          {serverError && <div className="error">{serverError}</div>}

          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Please wait...' : 'Log in'}
          </button>
        </form>

        <p className="link">New here? <Link href="/register">Create an account</Link></p>
      </div>
    </div>
  );
}