'use client';
import { useState } from 'react';
import { Activity } from 'lucide-react';
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  latest,
  Point,
  useMetrics,
  windows,
} from '@/lib/api/instances/metrics';
import type { AdminInstanceResponse } from '@/lib/types/instance';

const mib = 1024 * 1024;
const fmt = (v: number | null | undefined, d = 1) =>
  v == null ? '—' : v.toFixed(d);
const memory = (v: number | null | undefined) => (v == null ? null : v / mib);
const clock = (t: number) =>
  new Date(t * 1000).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
function ResourceChart({
  cpu,
  points,
  current,
}: {
  cpu: boolean;
  points: Point[];
  current?: Point | null;
}) {
  const value = cpu ? current?.cpu_cores : memory(current?.memory_usage_bytes);
  const limit = cpu
    ? current?.cpu_quota_cores
    : memory(current?.memory_limit_bytes);
  const percent =
    value != null && limit && limit > 0 ? (value / limit) * 100 : null;
  const unit = cpu ? 'cores' : 'MiB';
  const color = cpu ? '#0ea5e9' : '#10b981';
  const chart = points.map((p) => ({
    time: p.timestamp,
    Usage: cpu ? p.cpu_cores : memory(p.memory_usage_bytes),
    Peak: cpu ? p.cpu_cores_max : memory(p.memory_usage_bytes_max),
    Working: memory(p.memory_working_set_bytes),
  }));
  return (
    <section className="rounded-lg border p-4 min-w-0">
      <div className="flex justify-between gap-2 items-baseline">
        <h3 className="font-semibold">{cpu ? 'CPU' : 'Memory'}</h3>
        {percent != null && (
          <span className="text-xs text-muted-foreground">
            {fmt(percent, 0)}% of limit
          </span>
        )}
      </div>
      <div className="mt-1 font-mono text-lg">
        {fmt(value, cpu ? 3 : 1)}{' '}
        <span className="text-sm text-muted-foreground">
          {limit != null && <>/ {fmt(limit, cpu ? 2 : 0)} </>}
          {unit}
        </span>
      </div>
      {percent != null && (
        <div className="my-2 h-1 bg-muted overflow-hidden rounded">
          <div
            style={{
              width: Math.min(100, percent ?? 0) + '%',
              backgroundColor: color,
            }}
            className="h-full"
          />
        </div>
      )}
      <div className="h-40 text-xs">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chart}
            margin={{ top: 10, right: 12, bottom: 0, left: 0 }}
          >
            <CartesianGrid
              vertical={false}
              stroke="currentColor"
              opacity={0.12}
            />
            <XAxis
              dataKey="time"
              minTickGap={34}
              tickFormatter={clock}
              tickLine={false}
            />
            <YAxis width={44} tickLine={false} axisLine={false} tickCount={4} />
            <Tooltip
              labelFormatter={(t) =>
                new Date(Number(t) * 1000).toLocaleString()
              }
              contentStyle={{
                background: 'var(--background)',
                borderRadius: 8,
              }}
              formatter={(v) => fmt(Number(v), cpu ? 3 : 1) + ' ' + unit}
            />
            <Line
              dataKey="Peak"
              stroke={color}
              strokeDasharray="4 4"
              opacity={0.65}
              dot={false}
              isAnimationActive={false}
            />
            <Line
              dataKey="Usage"
              stroke={color}
              strokeWidth={2}
              dot={points.length === 1}
              isAnimationActive={false}
            />
            {!cpu && (
              <Line
                name="Working set"
                dataKey="Working"
                stroke="#a78bfa"
                dot={false}
                isAnimationActive={false}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="text-xs text-muted-foreground">
        ━ Usage · ┄ Peak{!cpu && ' · 🟣 Working set'}
      </p>
      {!cpu && percent != null && percent >= 90 && (
        <p className="mt-2 text-sm text-destructive">
          High memory usage · OOM risk
        </p>
      )}
    </section>
  );
}

function History({ id }: { id: string }) {
  const [range, setRange] = useState(windows[0]);
  const [paused, setPaused] = useState(false);
  const { points, status } = useMetrics(id, range, paused);
  const fresh = useQuery({
    queryKey: ['latest-metrics', id],
    queryFn: ({ signal }) => latest(id, signal),
    enabled: range.step > 15 && !paused,
    refetchInterval: 15000,
    retry: false,
  });
  const current = (range.step > 15 ? fresh.data : null) ?? points.at(-1);
  return (
    <>
      <div className="flex flex-wrap items-center gap-1">
        {windows.map((w) => (
          <Button
            key={w.name}
            variant={w === range ? 'default' : 'outline'}
            size="sm"
            aria-pressed={range === w}
            onClick={() => {
              setPaused(false);
              setRange(w);
            }}
          >
            {w.name}
          </Button>
        ))}
        <Button
          size="sm"
          variant="ghost"
          className="ml-auto"
          onClick={() => setPaused((v) => !v)}
        >
          {paused ? 'Resume live updates' : 'Pause live updates'}
        </Button>
      </div>
      <p role="status" className="text-xs text-muted-foreground">
        {paused ? 'Paused' : status} ·{' '}
        {current
          ? 'Last sample ' + new Date(current.timestamp * 1000).toLocaleString()
          : 'No sample received yet'}{' '}
        · 30 s collection delay
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <ResourceChart cpu points={points} current={current} />
        <ResourceChart cpu={false} points={points} current={current} />
      </div>
    </>
  );
}
export function MetricsDialog({
  instance,
}: {
  instance: AdminInstanceResponse;
}) {
  if (!instance.metrics_enabled) return null;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" title="Instance metrics">
          <Activity />
          Metrics
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{instance.challenge_name} · Resources</DialogTitle>
          <DialogDescription>
            Instance {instance.instance_id} · All player services combined
          </DialogDescription>
        </DialogHeader>
        <History key={instance.instance_id} id={instance.instance_id} />
      </DialogContent>
    </Dialog>
  );
}

export function TopInstances({
  instances,
}: {
  instances: AdminInstanceResponse[];
}) {
  const [cpu, setCpu] = useState(true);
  const ids = instances
    .filter((i) => i.metrics_enabled)
    .map((i) => i.instance_id)
    .sort();
  const query = useQuery({
    queryKey: ['top-instances', ids],
    enabled: ids.length > 0,
    refetchInterval: 60000,
    staleTime: 45000,
    retry: false,
    queryFn: async ({ signal }) => {
      const samples = new Map<string, Point>();
      const queue = [...ids];
      await Promise.all(
        Array.from({ length: 3 }, async () => {
          while (queue.length && !signal.aborted) {
            const id = queue.shift()!;
            const point = await latest(id, signal).catch(() => null);
            if (point) samples.set(id, point);
          }
        })
      );
      return samples;
    },
  });
  if (!ids.length) return null;
  const rows = instances
    .map((instance) => ({ instance, p: query.data?.get(instance.instance_id) }))
    .filter(({ p }) => p != null);
  const val = (p?: Point) => (cpu ? p?.cpu_cores : p?.memory_usage_bytes) ?? -1;
  return (
    <section className="border rounded-lg p-4 space-y-3">
      <div className="flex items-center gap-2">
        <h2 className="mr-auto font-medium">Top instances</h2>
        <Button
          size="sm"
          variant={cpu ? 'default' : 'outline'}
          onClick={() => setCpu(true)}
        >
          CPU
        </Button>
        <Button
          size="sm"
          variant={cpu ? 'outline' : 'default'}
          onClick={() => setCpu(false)}
        >
          Memory
        </Button>
      </div>
      {!rows.length ? (
        <p className="text-muted-foreground text-sm">
          {query.isFetching
            ? 'Loading usage…'
            : 'No recent samples · Check again after the next 30 s collection interval.'}
        </p>
      ) : (
        rows
          .sort((a, b) => val(b.p) - val(a.p))
          .slice(0, 5)
          .map(({ instance: i, p }) => (
            <div
              key={i.instance_id}
              className="flex flex-wrap gap-3 items-center text-sm"
            >
              <strong>{i.username}</strong>
              <span className="mr-auto text-muted-foreground">
                {i.challenge_name}
              </span>
              <span className="font-mono">
                {fmt(p?.cpu_cores, 3)} cores ·{' '}
                {fmt(memory(p?.memory_usage_bytes))} MiB
              </span>
              <MetricsDialog instance={i} />
            </div>
          ))
      )}
    </section>
  );
}

export function HydraTotals() {
  const totals = useQuery({
    queryKey: ['latest-metrics', 'total'],
    queryFn: ({ signal }) => latest('total', signal),
    refetchInterval: 30000,
    retry: false,
  });
  const p = totals.data;
  return (
    <section className="flex flex-wrap items-center gap-5 rounded-lg border p-4">
      <div className="mr-auto">
        <h2 className="font-medium">Hydra total</h2>
        <p className="text-sm text-muted-foreground">
          Players, checkers, controller, web, databases and monitoring
        </p>
      </div>
      {totals.isError ? (
        <span>Metrics unavailable</span>
      ) : !p ? (
        <span>
          {totals.isPending ? 'Loading usage…' : 'Waiting for samples'}
        </span>
      ) : (
        <div className="flex gap-5 text-sm">
          <div>
            CPU<div className="font-mono">{fmt(p.cpu_cores, 3)} cores</div>
          </div>
          <div>
            Memory
            <div className="font-mono">
              {fmt(memory(p.memory_usage_bytes))} MiB
            </div>
          </div>
          <div>
            Working set
            <div className="font-mono">
              {fmt(memory(p.memory_working_set_bytes))} MiB
            </div>
          </div>
        </div>
      )}
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <Activity />
            Total history
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Hydra total usage</DialogTitle>
            <DialogDescription>
              Combined CPU and memory use across Hydra services and all
              challenge workloads.
            </DialogDescription>
          </DialogHeader>
          <History id="total" />
        </DialogContent>
      </Dialog>
    </section>
  );
}
