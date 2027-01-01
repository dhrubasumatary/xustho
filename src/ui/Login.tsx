import { useState, type FormEvent, type ReactNode } from 'react';
import { DEFAULT_MIN_PASSWORD_LENGTH } from '@convex-dev/auth/methods/username-password';
import {
  useSignInWithUsernamePassword,
  useSignUpWithUsernamePassword,
} from '@convex-dev/auth/methods/username-password/react';
import { api } from '../../convex/_generated/api';
import { Mark } from './Consult';
import './login.css';

export function Notice({ children }: { children: ReactNode }) {
  return <main className="loginPage">
    <section className="loginPanel">
      <div className="loginBrand"><Mark /><span className="loginBrandText"><span className="loginBrandName">Xustho</span><span className="loginBrandBy">Built by Namaskar AI</span></span></div>
      {children}
      <footer className="loginFoot"><span><b>Xustho</b> · Built by Namaskar AI</span><span>© 2027 Claviq Private Limited</span></footer>
    </section>
  </main>;
}

export function Login() {
  const { signUp, pending: creating } = useSignUpWithUsernamePassword(api.auth);
  const { signIn, pending: entering } = useSignInWithUsernamePassword(api.auth);
  const [register, setRegister] = useState(false);
  const [error, setError] = useState('');
  const [complete, setComplete] = useState(false);
  const busy = creating || entering || complete;
  const title = register ? 'Create account' : 'Sign in';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    setError('');
    try {
      const result = await (register ? signUp : signIn)({
        username: String(data.get('username')).trim(),
        password: String(data.get('password')),
      });
      if (result.status === 'complete') return setComplete(true);
      const issue = result.userError;
      switch (issue.error) {
        case 'USERNAME_TAKEN': return setError('That username is taken. Choose another one.');
        case 'USERNAME_TOO_SHORT': return setError(`Use at least ${issue.minimumLength} characters for your username.`);
        case 'USERNAME_TOO_LONG': return setError(`Use at most ${issue.maximumLength} characters for your username.`);
        case 'USERNAME_HAS_SURROUNDING_WHITESPACE':
        case 'USERNAME_HAS_INVALID_CHARACTERS': return setError('Try a username with only letters and numbers.');
        case 'PASSWORD_TOO_SHORT': return setError(`Use at least ${issue.minimumLength} characters for your password.`);
        case 'PASSWORD_TOO_LONG': return setError(`Use at most ${issue.maximumLength} characters for your password.`);
        case 'PASSWORD_HAS_SURROUNDING_WHITESPACE': return setError('Remove spaces at the start or end of your password.');
        case 'PASSWORD_TOO_COMMON': return setError('This password is too common. Choose another one.');
        case 'USER_NOT_FOUND':
        case 'INVALID_CREDENTIALS': return setError('Incorrect username or password.');
        case 'RATE_LIMITED': return setError(`Too many attempts. Try again in ${Math.ceil(issue.retryAfterMs / 1000)} seconds.`);
        case 'OTHER_ERROR': return setError('Unable to continue. Please try again.');
        default: issue satisfies never;
      }
    } catch {
      setError('Check your connection and try again.');
    }
  }

  return <Notice>
    <h1>{title}</h1>
    <p>Demo workspace · Use synthetic data only.</p>
    <form onSubmit={submit}>
      <label>Username
        <input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required disabled={busy} />
      </label>
      <label>Password
        <input key={title} name="password" type="password" required disabled={busy}
          autoComplete={register ? 'new-password' : 'current-password'}
          minLength={register ? DEFAULT_MIN_PASSWORD_LENGTH : undefined} />
        {register && <small>At least {DEFAULT_MIN_PASSWORD_LENGTH} characters</small>}
      </label>
      {error && <div role="alert">{error}</div>}
      <button disabled={busy} type="submit">{busy ? register ? 'Creating account…' : 'Signing in…' : title}</button>
    </form>
    <button type="button" disabled={busy} onClick={() => { setRegister(!register); setError(''); }}>
      {register ? 'Already registered? Sign in' : 'Create account'}
    </button>
  </Notice>;
}
