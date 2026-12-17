'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { api } from '../../lib/api';
import { useAuthStore, type AuthUser } from '../../store/useAuthStore';

type Mode = 'register' | 'login';

export default function AccountPage() {
  const { user, setAuth, logout } = useAuthStore();
  const [mode, setMode] = useState<Mode>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const tabId = useId();
  const reduced = useReducedMotion();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (mode === 'register') {
      if (!name.trim()) {
        setError('Please enter your name.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
      if (password !== confirm) {
        setError('Passwords do not match.');
        return;
      }
    }
    setBusy(true);
    try {
      const endpoint = mode === 'register' ? '/auth/register' : '/auth/login';
      const body = mode === 'register' ? { name: name.trim(), email, password } : { email, password };
      const result = await api<{ token: string; user: AuthUser }>(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      setAuth(result.user, result.token);
      if (result.user.role === 'admin') {
        sessionStorage.setItem('thread-admin-token', result.token);
      }
      setPassword('');
      setConfirm('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  }

  if (user) {
    return (
      <main className="content-section page">
        <div className="eyebrow">YOUR THREAD ACCOUNT</div>
        <h1>WELCOME, {user.name.toUpperCase()}.</h1>
        <div className="form-panel narrow account-card">
          <p className="muted">Signed in as</p>
          <p><strong>{user.email}</strong></p>
          <p className="muted">Role: {user.role}</p>
          <div className="card-actions" style={{ marginTop: 22 }}>
            <Link className="button primary glow-button" href="/studio">Open Studio</Link>
            <Link className="button outline" href="/saved">Saved Designs</Link>
            {user.role === 'admin' && (
              <Link className="button outline" href="/admin">Admin Dashboard</Link>
            )}
          </div>
          <button
            className="text-link"
            style={{ marginTop: 22 }}
            onClick={() => {
              sessionStorage.removeItem('thread-admin-token');
              logout();
            }}
          >
            Sign out
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="content-section page">
      <div className="eyebrow">JOIN THREAD STUDIO</div>
      <h1>{mode === 'register' ? 'CREATE ACCOUNT.' : 'SIGN IN.'}</h1>
      <p className="muted">Save your vibe, check out faster, or manage your orders.</p>
      <div className="narrow" style={{ marginTop: 28 }}>
        <LayoutGroup id={tabId}>
          <div className="auth-tabs" role="tablist" aria-label="Account mode">
            {([['register', 'Create account'], ['login', 'Sign in']] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={mode === key}
                className={mode === key ? 'active' : ''}
                onClick={() => {
                  setMode(key);
                  setError('');
                }}
              >
                {mode === key && (
                  <motion.span
                    layoutId="auth-tab-pill"
                    className="side-pill"
                    transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 360, damping: 30 }}
                  />
                )}
                {label}
              </button>
            ))}
          </div>
        </LayoutGroup>

        <form className="form-panel" onSubmit={submit}>
          {mode === 'register' && (
            <label>
              Full name
              <input
                type="text"
                required
                maxLength={80}
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Your name"
              />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              required
              maxLength={254}
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              required
              minLength={8}
              maxLength={200}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="At least 8 characters"
            />
          </label>
          {mode === 'register' && (
            <label>
              Confirm password
              <input
                type="password"
                required
                minLength={8}
                maxLength={200}
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                placeholder="Re-enter password"
              />
            </label>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button className="button primary full glow-button" disabled={busy}>
            {busy ? (mode === 'register' ? 'Creating account…' : 'Signing in…') : mode === 'register' ? 'Create account' : 'Sign in'}
          </button>
        </form>
      </div>
    </main>
  );
}
