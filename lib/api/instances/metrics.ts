'use client';

import { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { API_BASE_URL } from '@/lib/constants';

export interface Point {
  timestamp: number;
  cpu_cores: number | null;
  cpu_cores_max: number | null;
  cpu_quota_cores: number | null;
  memory_usage_bytes: number | null;
  memory_usage_bytes_max: number | null;
  memory_working_set_bytes: number | null;
  memory_working_set_bytes_max: number | null;
  memory_limit_bytes: number | null;
}

const endpoint = (id: string) =>
  API_BASE_URL + '/admin/metrics/' + encodeURIComponent(id);
const headers = () => ({ Authorization: 'Bearer ' + Cookies.get('auth') });

export async function latest(id: string, signal: AbortSignal) {
  const start = Math.floor(Date.now() / 1000) - 180;
  const response = await fetch(endpoint(id) + '?start=' + start, {
    headers: headers(),
    signal,
    cache: 'no-store',
  });
  if (!response.ok) throw new Error('Metrics unavailable');
  const { data }: { data: Point[] } = await response.json();
  return data.at(-1) ?? null;
}

export const windows = [
  { name: '15 min', seconds: 900, step: 15 },
  { name: '1 hour', seconds: 3600, step: 15 },
  { name: '6 hours', seconds: 21600, step: 60 },
  { name: '24 hours', seconds: 86400, step: 300 },
  { name: '7 days', seconds: 604800, step: 1800 },
];

type View = { points: Point[]; status: string };
const empty: View = { points: [], status: 'Connecting' };

// Like Jikan, fetch SSE with the normal Bearer header. Native EventSource
// cannot supply it. Keep the cursor scoped to the current instance and step.
export function useMetrics(
  id: string,
  range: (typeof windows)[number],
  paused: boolean
) {
  const [view, setView] = useState<View>(empty);
  useEffect(() => {
    if (paused) return;
    setView(empty);
    const ctl = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    let cursor = '';
    let delay = 2000;
    const points = new Map<number, Point>();
    const status = (status: string) => setView((v) => ({ ...v, status }));
    async function connect() {
      try {
        const params = new URLSearchParams({
          step: String(range.step),
          count: '1000',
        });
        if (!cursor)
          params.set(
            'start',
            String(Math.floor(Date.now() / 1000) - range.seconds)
          );
        const response = await fetch(endpoint(id) + '/stream?' + params, {
          signal: ctl.signal,
          cache: 'no-store',
          headers: {
            ...headers(),
            Accept: 'text/event-stream',
            ...(cursor ? { 'Last-Event-ID': cursor } : {}),
          },
        });
        if ([401, 403, 404].includes(response.status)) {
          status('Access ended or instance stopped');
          return;
        }
        if (response.status === 400) cursor = '';
        if (response.status === 429) delay = 60000;
        if (!response.ok || !response.body) throw new Error();
        const reader = response.body
          .pipeThrough(new TextDecoderStream())
          .getReader();
        let buffer = '';
        while (!ctl.signal.aborted) {
          const chunk = await reader.read();
          if (chunk.done) break;
          buffer += chunk.value;
          let end;
          while ((end = buffer.indexOf('\n\n')) >= 0) {
            const frame = buffer.slice(0, end);
            buffer = buffer.slice(end + 2);
            if (frame.startsWith(':')) {
              status('Live');
              continue;
            }
            const lines = frame.split('\n');
            const field = (key: string) =>
              lines
                .find((line) => line.startsWith(key + ':'))
                ?.slice(key.length + 1)
                .trim();
            const event = field('event');
            if (event === 'superseded') {
              status('Opened in another tab');
              await reader.cancel();
              return;
            }
            if (event !== 'metrics') throw new Error();
            const payload = JSON.parse(field('data') ?? '') as {
              data: Point[];
              instance_id: string;
              end: number;
            };
            if (payload.instance_id !== id) throw new Error();
            for (const p of payload.data) points.set(p.timestamp, p);
            for (const key of points.keys())
              if (key < payload.end - range.seconds) points.delete(key);
            cursor = field('id') ?? '';
            delay = 2000;
            setView({
              status: 'Live',
              points: Array.from(points.values()).sort(
                (a, b) => a.timestamp - b.timestamp
              ),
            });
          }
        }
      } catch {
        if (ctl.signal.aborted) return;
      }
      if (ctl.signal.aborted) return;
      status('Reconnecting');
      timer = setTimeout(connect, delay);
      delay = Math.min(30000, delay * 2);
    }
    void connect();
    return () => {
      ctl.abort();
      clearTimeout(timer);
    };
  }, [id, range, paused]);
  return paused ? { ...view, status: 'Paused' } : view;
}
