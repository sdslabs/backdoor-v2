'use client';
import {
  useCallback,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from 'react';
import { Button } from '@/components/ui/button';
import { AuthInput } from '@/components/ui/auth-input';
import { googleAction } from '@/lib/api/auth/login';
import { useAuthStore } from '@/lib/stores/auth-store';
import { getAuthAxios } from '@/lib/api/axios';

const pending = 'hydra-google-request';
function start(client: string) {
  const state = crypto.randomUUID(),
    nonce = crypto.randomUUID();
  sessionStorage.setItem(
    pending,
    JSON.stringify({
      state,
      nonce,
      page: new URLSearchParams(location.search).get('continue'),
    })
  );
  const params = new URLSearchParams({
    client_id: client,
    redirect_uri: location.origin + '/',
    response_type: 'id_token',
    scope: 'openid email profile',
    hd: '*',
    prompt: 'select_account',
    state,
    nonce,
  });
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + params);
}

export function GoogleLogin({ children }: { children: ReactNode }) {
  const [client, setClient] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState('');
  const destination = useRef('/dashboard');
  const identity = useRef<{ credential: string; nonce: string } | null>(null);
  const { setRole, setIsLoggedIn } = useAuthStore();
  const submit = useCallback(
    async (profile?: { name: string; username: string; 'ssh-key': string }) => {
      if (!identity.current) return;
      setBusy(true);
      setError('');
      try {
        const result = await googleAction(
          identity.current.credential,
          identity.current.nonce,
          profile
        );
        if (!result.success) {
          setError(result.errors?.general || 'Please sign in again.');
          return;
        }
        if (result.verifiedEmail) {
          setEmail(result.verifiedEmail);
          return;
        }
        identity.current = null;
        setRole(result.role);
        setIsLoggedIn(true);
        location.replace(destination.current);
      } catch {
        setError('Google sign-in unavailable. Please try again.');
      } finally {
        setBusy(false);
      }
    },
    [setIsLoggedIn, setRole]
  );
  useEffect(() => {
    const ctl = new AbortController();
    getAuthAxios()
      .get('/auth/google/config', { signal: ctl.signal })
      .then((r) => setClient(r.data.client_id))
      .catch(() => {
        if (!ctl.signal.aborted) setError('Google sign-in unavailable');
      });
    const params = new URLSearchParams(location.hash.slice(1));
    if (params.has('id_token') || params.has('error')) {
      history.replaceState(history.state, '', location.pathname);
      const request = JSON.parse(sessionStorage.getItem(pending) || 'null');
      sessionStorage.removeItem(pending);
      const credential = params.get('id_token');
      if (
        !request?.state ||
        request.state !== params.get('state') ||
        !credential
      )
        setError('Google sign-in cancelled or expired. Please try again.');
      else {
        if (
          [
            '/dashboard/challenge',
            '/dashboard/instances',
            '/dashboard/profile',
            '/dashboard/leaderboard',
            '/profile',
          ].includes(request.page)
        )
          destination.current = request.page;
        identity.current = { credential, nonce: request.nonce };
        void submit();
      }
    }
    return () => ctl.abort();
  }, [submit]);
  const message = error && (
    <p role="alert" className="text-sm text-destructive">
      {error}
    </p>
  );
  if (email)
    return (
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const values = new FormData(e.currentTarget);
          void submit({
            username: String(values.get('username')),
            name: String(values.get('name')),
            'ssh-key': String(values.get('ssh-key')),
          });
        }}
      >
        <div className="rounded-lg border bg-muted/40 p-3">
          <p className="text-xs text-muted-foreground">Verified by Google</p>
          <p className="break-all font-medium">{email}</p>
        </div>
        <AuthInput
          id="full-name"
          name="name"
          label="Full name"
          autoComplete="name"
          maxLength={100}
          required
        />
        <AuthInput
          id="google-username"
          name="username"
          label="Username"
          autoComplete="username"
          minLength={3}
          maxLength={12}
          required
        />
        <p className="text-xs text-muted-foreground">
          3–12 letters, digits, dots, underscores or hyphens. Start with a
          letter or digit.
        </p>
        <AuthInput
          id="signup-key"
          name="ssh-key"
          label="SSH public key"
          placeholder="ssh-ed25519 AAAA…"
          required
        />
        <p className="text-xs text-muted-foreground">
          Paste the contents of your .pub file. Never share a private key.
        </p>
        {message}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? 'Saving…' : 'Finish signup'}
        </Button>
        <Button
          className="w-full"
          variant="ghost"
          type="button"
          disabled={busy}
          onClick={() => {
            identity.current = null;
            setEmail('');
            setError('');
          }}
        >
          Back to sign in
        </Button>
      </form>
    );
  return (
    <>
      {
        <div className="space-y-3 mb-5">
          <Button
            size="lg"
            className="w-full"
            disabled={busy || !client}
            type="button"
            onClick={() => start(client)}
          >
            {busy
              ? 'Signing in…'
              : client
                ? 'Sign in with Google'
                : error
                  ? 'Google unavailable'
                  : 'Loading Google…'}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Students · Use your IIT Roorkee Workspace account
          </p>
          <div className="border-t pt-2 text-xs text-muted-foreground">
            Local sign-in · Admin and test accounts
          </div>
        </div>
      }
      {message}
      {!client && error && (
        <button onClick={() => location.reload()} className="underline">
          Retry Google sign-in
        </button>
      )}
      {!busy && children}
    </>
  );
}
