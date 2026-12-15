'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { validateRegister, passwordStrength, NAME_MAX, EMAIL_MAX, PASSWORD_MAX } from '@/lib/validators';
import { useAuth } from './AuthProvider';

const STRENGTH = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];

function EyeIcon({ open }) {
  return open ? (
    // eye (password visible)
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    // eye with slash (password hidden)
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a19.8 19.8 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A10.9 10.9 0 0 1 12 5c7 0 11 7 11 7a19.9 19.9 0 0 1-3.17 4.19" />
      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const { user, login } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) router.replace('/dashboard');
  }, [user, router]);

  const errors = validateRegister(form);
  const strength = passwordStrength(form.password);

  const change = (e) => {
    setServerError('');
    setForm({ ...form, [e.target.name]: e.target.value });
  };
  const blur = (e) => setTouched({ ...touched, [e.target.name]: true });

  // Show an error only after the field was touched (or the form was submitted)
  const err = (field) => (touched[field] ? errors[field] : '');

  async function submit(e) {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true, confirm: true });
    if (Object.keys(errors).length) return;

    setBusy(true);
    setServerError('');
    try {
      const { name, email, password } = form;
      const data = await api('/register', {
        method: 'POST',
        body: { name: name.trim(), email: email.trim(), password },
      });
      login(data.user);
      router.push('/dashboard');
    } catch (e2) {
      setServerError(e2.message);
    } finally {
      setBusy(false);
    }
  }

  // Normal text field
  const field = (name, label, props = {}) => (
    <>
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        value={form[name]}
        onChange={change}
        onBlur={blur}
        className={err(name) ? 'invalid' : ''}
        aria-invalid={!!err(name)}
        {...props}
      />
      {err(name) && <div className="field-error">{err(name)}</div>}
    </>
  );

  // Password field with an eye toggle
  const passwordField = (name, label, visible, setVisible, props = {}) => (
    <>
      <label htmlFor={name}>{label}</label>
      <div className="pw-wrap">
        <input
          id={name}
          name={name}
          type={visible ? 'text' : 'password'}
          value={form[name]}
          onChange={change}
          onBlur={blur}
          className={err(name) ? 'invalid' : ''}
          aria-invalid={!!err(name)}
          maxLength={PASSWORD_MAX}
          autoComplete="new-password"
          {...props}
        />
        <button
          type="button"
          className="pw-toggle"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          title={visible ? 'Hide password' : 'Show password'}
        >
          <EyeIcon open={visible} />
        </button>
      </div>
      {err(name) && <div className="field-error">{err(name)}</div>}
    </>
  );

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h2>Create your account</h2>
        <p className="muted">Start tracking your glucose in under a minute.</p>

        <form onSubmit={submit} noValidate>
          {field('name', 'Name', { placeholder: 'Your name', maxLength: NAME_MAX, autoComplete: 'name' })}
          {field('email', 'Email', { type: 'email', placeholder: 'you@example.com', maxLength: EMAIL_MAX, autoComplete: 'email' })}

          {passwordField('password', 'Password', showPw, setShowPw, { placeholder: 'At least 8 characters' })}

          {form.password && (
            <div className="strength">
              <div className="strength-bar">
                <span className={`s${strength}`} style={{ width: `${(strength / 4) * 100}%` }} />
              </div>
              <small>{STRENGTH[strength]}</small>
            </div>
          )}
          <div className="hint">Use 8+ characters with letters and numbers.</div>

          {passwordField('confirm', 'Confirm password', showConfirm, setShowConfirm, {
            placeholder: 'Re-enter your password',
          })}

          {serverError && <div className="error">{serverError}</div>}

          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Please wait...' : 'Sign up'}
          </button>
        </form>

        <p className="link">Already have an account? <Link href="/login">Log in</Link></p>
      </div>
    </div>
  );
}