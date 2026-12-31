'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { AuthInput } from '@/components/ui/auth-input';
import { getAuthenticatedAxios } from '@/lib/api/axios';
import type { Account, UserProfile } from '@/lib/types/profile';

function PublicKey({ value }: { value: string }) {
  if (!value)
    return (
      <p className="text-sm text-muted-foreground">No SSH public key saved</p>
    );
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm">SSH public key</span>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(value);
              toast.success('Public key copied');
            } catch {
              toast.error('Select and copy the key manually');
            }
          }}
        >
          Copy
        </Button>
      </div>
      <code className="block max-h-24 overflow-auto rounded bg-muted p-2 text-xs break-all">
        {value}
      </code>
    </div>
  );
}

export function EditAccount({ user }: { user: UserProfile }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const a = user.account;
  if (!a) return null;
  return (
    <section className="rounded-xl border p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="mr-auto min-w-0">
          <h2 className="font-medium break-words">{a.name || user.username}</h2>
          <p className="text-muted-foreground text-sm break-all">
            {user.email} · {a.provider}
          </p>
        </div>
        {!editing && (
          <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
            Edit profile
          </Button>
        )}
      </div>
      {!editing ? (
        <>
          <PublicKey value={a.ssh_key} />
          <p className="text-sm">Key changes apply to new instances only.</p>
          {!a.ssh_key && (
            <button
              className="underline"
              onClick={() => {
                setEditing(true);
                requestAnimationFrame(() =>
                  document.getElementById('key')?.focus()
                );
              }}
            >
              Add SSH public key
            </button>
          )}
        </>
      ) : (
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            setSaving(true);
            setError('');
            try {
              const api = await getAuthenticatedAxios();
              await api.put(
                '/profile',
                new URLSearchParams({
                  name: String(data.get('name')),
                  'ssh-key': String(data.get('ssh-key')),
                })
              );
              router.refresh();
              setEditing(false);
              toast.success('Profile saved');
            } catch (err) {
              setError(
                (err instanceof AxiosError && err.response?.data?.error) ||
                  'Unable to save changes'
              );
            } finally {
              setSaving(false);
            }
          }}
        >
          <AuthInput
            name="name"
            id="profile-name"
            label="Full name"
            defaultValue={a.name}
            required
            maxLength={100}
          />
          <label htmlFor="key" className="block text-sm">
            SSH public key
          </label>
          <textarea
            id="key"
            name="ssh-key"
            rows={3}
            className="rounded-md border p-3 w-full font-mono text-sm"
            placeholder="ssh-ed25519 AAAA…"
            defaultValue={a.ssh_key}
            required={!!a.ssh_key}
          />
          <p className="text-sm text-muted-foreground">
            Paste only your .pub file. Key changes apply to newly spawned
            instances. Running instances keep their current key.
          </p>
          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={saving}
              onClick={() => {
                setEditing(false);
                setError('');
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}

type Detail = {
  account: Account;
  id: number;
  rank: number;
  score: number;
  role: string;
  status: number;
  challenges: { name: string; points: number; solvedAt: string }[];
};
export function AccountDetails({ username }: { username: string }) {
  const q = useQuery({
    queryKey: ['account-details', username],
    queryFn: async () => {
      const api = await getAuthenticatedAxios();
      return (
        await api.get<Detail>('/info/user/' + encodeURIComponent(username))
      ).data;
    },
  });
  if (q.isPending) return <p>Loading account…</p>;
  const u = q.data;
  if (!u?.account) return <p>Could not load account details</p>;
  const a = u.account;
  const fields = [
    ['Full name', a.name],
    ['User ID', u.id],
    ['Sign-in', a.provider],
    ['Rank', u.status === 0 && u.role === 'contestant' ? '#' + u.rank : '—'],
    ['Score', u.score],
    ['Frozen score', a.frozen_score],
    [
      'Joined',
      Number.isFinite(Date.parse(a.created_at))
        ? new Date(a.created_at).toUTCString()
        : 'Unavailable',
    ],
    [
      'Updated',
      Number.isFinite(Date.parse(a.updated_at))
        ? new Date(a.updated_at).toUTCString()
        : 'Unavailable',
    ],
  ];
  return (
    <section className="min-w-0 space-y-3">
      <dl className="grid grid-cols-2 gap-3 text-sm">
        {fields.map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs text-muted-foreground">{k}</dt>
            <dd className="break-words">{v || v === 0 ? v : '—'}</dd>
          </div>
        ))}
      </dl>
      <PublicKey value={a.ssh_key} />
      <details className="text-sm">
        <summary className="cursor-pointer">
          Solved challenges ({u.challenges.length})
        </summary>
        {u.challenges.map((ch) => (
          <div key={ch.name} className="py-2 border-b">
            {ch.name} · {ch.points} pts ·{' '}
            {new Date(ch.solvedAt).toLocaleString()}
          </div>
        ))}
      </details>
    </section>
  );
}
