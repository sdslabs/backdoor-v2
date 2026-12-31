'use client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getAuthenticatedAxios } from '@/lib/api/axios';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
const modes = {
  open: ['Open', 'Allow registration, spawns and submissions.'],
  paused: [
    'Pause spawns',
    'Block all new spawns. Players can still check, extend and stop running instances.',
  ],
  frozen: [
    'Freeze platform',
    'Block new spawns, registration and participant changes including checks, submissions and stops. Login, reads, admin recovery and existing SSH connections remain available.',
  ],
} as const;
type Mode = keyof typeof modes;
export function Operations() {
  const cache = useQueryClient();
  const queryKey = ['admin-operations'];
  const state = useQuery({
    queryKey,
    refetchInterval: 15000,
    queryFn: async () => {
      const api = await getAuthenticatedAxios();
      return (await api.get<{ mode: Mode }>('/admin/operations')).data.mode;
    },
  });
  const update = useMutation({
    mutationFn: async (mode: Mode) => {
      const api = await getAuthenticatedAxios();
      return (await api.put<{ mode: Mode }>('/admin/operations', { mode })).data
        .mode;
    },
    onSuccess: async (mode) => {
      await cache.cancelQueries({ queryKey });
      cache.setQueryData(queryKey, mode);
      toast.success('Platform is ' + mode);
    },
    onError: () => toast.error('Could not change platform mode'),
  });
  const mode = state.data;
  return (
    <section className="rounded-lg border p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-medium mr-auto">Platform controls</h2>
        <span className="rounded bg-muted px-2 py-1 text-xs uppercase">
          {state.isError ? 'Unavailable' : (mode ?? 'Loading')}
        </span>
      </div>
      {mode && (
        <p className="text-sm text-muted-foreground">{modes[mode][1]}</p>
      )}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(modes) as Mode[]).map((m) => (
          <Button
            key={m}
            size="sm"
            disabled={!mode || state.isError || update.isPending || mode === m}
            variant={m === 'frozen' ? 'destructive' : 'outline'}
            onClick={() => {
              if (window.confirm(modes[m][0] + '? ' + modes[m][1]))
                update.mutate(m);
            }}
          >
            {modes[m][0]}
          </Button>
        ))}
      </div>
    </section>
  );
}
