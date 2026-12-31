'use client';
import { AccountDetails } from '../profile/account';
import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import { adminAllInstancesQuery, adminKillInstance } from '@/lib/api/instances';
import { modifyUserStatus } from '@/lib/api/users';
import { UserActionType, UserInfo, UserStatus } from '@/lib/types';
import { MetricsDialog } from '../instance/metrics';
import { instanceSSHHost } from '../instance/ssh-host';
import { toast } from 'sonner';

const labels: Record<UserActionType, string> = {
  promote: 'Make admin',
  demote: 'Revoke admin',
  archive: 'Deactivate account',
  restore: 'Restore account',
  ban: 'Ban',
  unban: 'Unban',
};
export function ManageUser({ user }: { user: UserInfo }) {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState('');
  const [action, setAction] = useState<UserActionType>();
  const client = useQueryClient();
  const instances = useQuery({ ...adminAllInstancesQuery(), enabled: open });
  const rows =
    instances.data?.filter((i) => i.user_id === String(user.id)) ?? [];
  const change = useMutation({
    mutationFn: (a: UserActionType) =>
      modifyUserStatus({ action: a, userIds: [user.id] }),
    onSuccess: async () => {
      setAction(undefined);
      setConfirm('');
      await client.invalidateQueries({ queryKey: ['users'] });
      toast.success('Account updated');
    },
    onError: () =>
      toast.error(
        'Cannot change this account. Check its current role and status.'
      ),
  });
  const stop = useMutation({
    mutationFn: adminKillInstance,
    onSuccess: () =>
      client.invalidateQueries({ queryKey: ['admin-instances'] }),
    onError: () => toast.error('Could not stop instance'),
  });
  const actions: UserActionType[] =
    user.username === 'beast-admin'
      ? []
      : user.role === 'admin'
        ? ['demote']
        : user.role !== 'contestant'
          ? []
          : user.status === 3
            ? ['restore']
            : user.status === 1
              ? ['unban']
              : user.status === 0
                ? ['promote', 'ban', 'archive']
                : ['ban'];
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        setConfirm('');
        setAction(undefined);
      }}
    >
      <DialogTrigger asChild>
        <Button
          aria-label={'Manage ' + user.username}
          variant="outline"
          size="sm"
        >
          Manage
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{user.username}</DialogTitle>
          <DialogDescription>
            {user.email} · {user.role} · {UserStatus[user.status]}
          </DialogDescription>
        </DialogHeader>
        {open && <AccountDetails username={user.username} />}
        <h3 className="font-medium">Active instances</h3>
        {instances.isError ? (
          <p>Could not load instances</p>
        ) : instances.isPending ? (
          <p>Loading…</p>
        ) : !rows.length ? (
          <p className="text-sm text-muted-foreground">No active instances</p>
        ) : (
          rows.map((i) => (
            <div
              key={i.instance_id}
              className="flex items-center gap-2 flex-wrap border rounded-md p-3"
            >
              <div className="mr-auto">
                <strong>{i.challenge_name}</strong>
                <p className="font-mono text-xs">
                  {instanceSSHHost(i)}:{i.default_port}
                </p>
                <p className="text-xs">
                  Expires {new Date(i.expires_at).toLocaleString()}
                </p>
              </div>
              <MetricsDialog instance={i} />
              <Button
                variant="destructive"
                size="sm"
                disabled={stop.isPending}
                onClick={() => {
                  if (
                    window.confirm(
                      'Stop ' +
                        i.challenge_name +
                        ' for ' +
                        user.username +
                        '? Unsaved work will be lost.'
                    )
                  )
                    stop.mutate(i.instance_id);
                }}
              >
                Stop
              </Button>
            </div>
          ))
        )}
        {action ? (
          <div className="space-y-3 border-t pt-4">
            <p>
              {labels[action]} account <strong>{user.username}</strong>?
            </p>
            {action === 'archive' && (
              <p className="text-sm">
                Sign-in will be disabled. Scores and submissions are retained
                for restoration. Running instances stay active until stopped or
                expired.
              </p>
            )}
            {action === 'promote' && (
              <p className="text-sm">
                This grants full event administration access.
              </p>
            )}
            <Input
              aria-label="Confirm username"
              placeholder={'Type ' + user.username + ' to confirm'}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
            <div className="flex gap-2">
              <Button
                disabled={change.isPending || confirm !== user.username}
                onClick={() => change.mutate(action)}
              >
                {labels[action]}
              </Button>
              <Button variant="outline" onClick={() => setAction(undefined)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex gap-2 flex-wrap">
            {actions.map((a) => (
              <Button
                key={a}
                variant={a === 'archive' ? 'destructive' : 'outline'}
                size="sm"
                onClick={() => {
                  setConfirm('');
                  setAction(a);
                }}
              >
                {labels[a]}
              </Button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
