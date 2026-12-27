import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { TextField } from '../ui/Fields';
import { Notice, Plate, Status } from '../ui/Display';
import { CarArt } from '../ui/CarArt';
import { DueTimeline } from '../charts/DueTimeline';
import { VERSION } from '../../constants/navigation';
import { signInWithGoogle, signInWithEmail, signUpWithEmail, resetPassword } from '../../auth';

function GoogleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.91c1.7-1.57 2.69-3.87 2.69-6.62z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.91-2.26c-.81.54-1.84.86-3.05.86-2.34 0-4.33-1.58-5.04-3.71H.96v2.33A9 9 0 0 0 9 18z" />
      <path fill="#FBBC05" d="M3.96 10.71A5.4 5.4 0 0 1 3.68 9c0-.6.1-1.18.28-1.71V4.96H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.04l3-2.33z" />
      <path fill="#EA4335" d="M9 3.58c1.32 0 2.51.46 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.96l3 2.33C4.67 5.16 6.66 3.58 9 3.58z" />
    </svg>
  );
}

const ERROR_MESSAGES = {
  'auth/invalid-email': 'Check the email address. It should look like name@example.com.',
  'auth/user-not-found': 'No account found with that email.',
  'auth/wrong-password': 'Incorrect password.',
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/email-already-in-use': 'An account already exists with that email — sign in instead.',
  'auth/weak-password': 'Password should be at least 6 characters.',
  'auth/popup-closed-by-user': null, // user just closed the Google popup — not a real error
  'auth/network-request-failed': 'Network error — check your connection and try again.',
};

// Sample entries for the panel beside the form: what the app shows you once
// a car is in it. Not real data.
const EXAMPLE = [
  { label: 'Road tax', days: 12, tone: 'warn', remaining: '12 days left' },
  { label: 'Engine oil', days: 64, tone: 'ok', remaining: '2,150 km left' },
  { label: 'Air filter', days: 170, tone: 'ok', remaining: '6 months left' },
  { label: 'Insurance', days: 285, tone: 'ok', remaining: '9 months left' },
];

export default function LoginPage() {
  const [mode, setMode] = useState('signin'); // signin | signup
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [resetSent, setResetSent] = useState(false);

  const handleError = (err) => {
    const known = ERROR_MESSAGES[err.code];
    if (known === null) return; // silently ignore (e.g. closed popup)
    setError(known || 'Couldn’t sign you in. Try again in a moment.');
  };

  const handleGoogle = async () => {
    setError(null);
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError(null); setResetSent(false);
    if (!email || !password) { setError('Enter both email and password.'); return; }
    setBusy(true);
    try {
      if (mode === 'signup') await signUpWithEmail(email, password);
      else await signInWithEmail(email, password);
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    if (!email) { setError('Enter your email first, then choose Forgot password.'); return; }
    setError(null);
    setBusy(true);
    try {
      await resetPassword(email);
      setResetSent(true);
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  };

  const signup = mode === 'signup';
  return (
    <div className="auth">
      <main className="auth-form">
        <div className="auth-brand"><img src="/icon-192.png?v=2" alt="" width="36" height="36" />Garage Log</div>
        <h1>{signup ? 'Create your account' : 'Sign in to your garage'}</h1>
        <p>{signup ? 'One login keeps your cars in sync on every device.' : 'Your cars and records, on every device.'}</p>

        <Button block onClick={handleGoogle} disabled={busy}><GoogleGlyph /> Continue with Google</Button>
        <div className="auth-or"><span>or use email</span></div>

        <form onSubmit={handleEmailSubmit} noValidate>
          <TextField label="Email" type="email" name="email" autoComplete="email" value={email} onChange={setEmail} placeholder="you@example.com" />
          <TextField label="Password" type="password" name="password" autoComplete={signup ? 'new-password' : 'current-password'} value={password} onChange={setPassword} hint={signup ? 'At least 6 characters.' : undefined} />
          {error && <Notice tone="bad">{error}</Notice>}
          {resetSent && <Notice tone="ok">Password reset email sent. Check your inbox.</Notice>}
          <Button variant="primary" type="submit" block busy={busy}>{signup ? 'Create account' : 'Sign in'}</Button>
        </form>

        <div className="auth-links">
          <button type="button" className="link" onClick={() => { setMode(signup ? 'signin' : 'signup'); setError(null); setResetSent(false); }}>{signup ? 'I already have an account' : 'Create an account'}</button>
          {!signup && <button type="button" className="link" onClick={handleReset} disabled={busy}>Forgot password</button>}
        </div>
        <footer>Garage Log {VERSION}, © 2026</footer>
      </main>
      <aside className="auth-aside">
        <CarArt color="white" />
        <h2>Know what your car needs before it’s due.</h2>
        <p>Services, road tax and insurance on one line, by distance or date.</p>
        <div className="auth-example">
          <div className="auth-example-head"><Plate>WXY 1234</Plate><span>Example</span></div>
          <DueTimeline entries={EXAMPLE} />
          <ul className="due-list num">{EXAMPLE.map(e => <li key={e.label}><b>{e.label}</b><Status tone={e.tone}>{e.remaining}</Status></li>)}</ul>
        </div>
      </aside>
    </div>
  );
}
