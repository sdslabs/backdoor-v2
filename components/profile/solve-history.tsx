'use client';
import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CircleCheck } from 'lucide-react';
import type { SolveHistory } from '@/lib/types/profile';

const date = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
});
export default function History({ solves }: { solves: SolveHistory[] }) {
  const [limit, setLimit] = useState(5);
  return (
    <Card className="min-w-0 gap-2 p-5">
      <h2 className="font-semibold">Solve history</h2>
      <ol className="divide-y">
        {solves.slice(0, limit).map((s) => (
          <li key={s.id} className="flex items-center gap-3 py-3 last:pb-0">
            <CircleCheck aria-hidden className="size-4 shrink-0 text-success" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold [overflow-wrap:anywhere]">
                <a
                  className="underline"
                  href={
                    '/dashboard/challenge?instance=' +
                    encodeURIComponent(s.challengeName)
                  }
                >
                  {s.challengeName}
                </a>
              </p>
              {Number.isFinite(s.solvedAt.getTime()) && (
                <time
                  dateTime={s.solvedAt.toISOString()}
                  className="text-xs text-muted-foreground"
                >
                  {date.format(s.solvedAt)} UTC
                </time>
              )}
            </div>
            <span className="shrink-0 font-mono text-xs text-primary">
              +{s.points} pts
            </span>
          </li>
        ))}
      </ol>
      {solves.length > 5 && (
        <Button
          className="mt-3"
          variant="outline"
          size="sm"
          onClick={() => setLimit(limit < solves.length ? limit + 10 : 5)}
        >
          {limit < solves.length ? 'Show more' : 'Show fewer'}
        </Button>
      )}
    </Card>
  );
}
