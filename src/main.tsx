import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Authenticated, AuthLoading, ConvexReactClient, Unauthenticated, useQuery } from 'convex/react';
import { ConvexAuthProvider, useAuthActions } from '@convex-dev/auth/react';
import { api } from '../convex/_generated/api';
import App from './ui/App';
import './styles/app.css';
import { Login, Notice } from './ui/Login';

function Workspace() {
  const id = useQuery(api.visits.currentUser);
  const { signOut } = useAuthActions();
  const [failed, setFailed] = useState(false);
  if (!id) return <Notice>Opening your workspace…</Notice>;
  return <>
    {failed && <div role="alert">Sign-out failed. Check your connection and try again.</div>}
    <App key={id} accountId={id} onSignOut={() => {
      setFailed(false);
      void signOut().catch(() => setFailed(true));
    }} />
  </>;
}

const url = import.meta.env.VITE_CONVEX_URL;
const app = import.meta.env.VITE_OFFLINE === '1' ? <App /> :
  !url ? <Notice>Set VITE_CONVEX_URL and restart the app to enable sign-in.</Notice> :
  <ConvexAuthProvider client={new ConvexReactClient(url)} api={api.auth}>
    <AuthLoading><Notice>Checking your session…</Notice></AuthLoading>
    <Unauthenticated><Login /></Unauthenticated>
    <Authenticated><Workspace /></Authenticated>
  </ConvexAuthProvider>;

createRoot(document.getElementById('root')!).render(<StrictMode>{app}</StrictMode>);
import './styles/clinic.css';

import './styles/visual.css'
import './styles/intake.css'
