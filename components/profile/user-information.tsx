import type { UserProfile } from '@/lib/types/profile';
import { Card } from '@/components/ui/card';
import { CircleCheck, Trophy, Zap } from 'lucide-react';
import PointsTimeGraph from './points-time-graph';
import SolveHistory from './solve-history';

import { EditAccount } from './account';
export default function Profile({
  user,
  editable = false,
}: {
  user: UserProfile;
  editable?: boolean;
}) {
  const { username, stats, solves } = user;
  const metrics = [
    {
      label: 'Rank',
      value: stats.rank > 0 ? '#' + stats.rank : '—',
      icon: Trophy,
    },
    {
      label: 'Points',
      value: stats.totalPoints.toLocaleString('en-US'),
      icon: Zap,
    },
    { label: 'Solved', value: stats.totalSolves, icon: CircleCheck },
  ];
  return (
    <section className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6 sm:py-9">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <div
            aria-hidden
            className="grid size-14 shrink-0 place-items-center rounded-xl bg-primary/10 text-xl font-bold uppercase text-primary"
          >
            {Array.from(username).slice(0, 2).join('')}
          </div>
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">Player profile</p>
            <h1 className="text-2xl font-bold tracking-tight [overflow-wrap:anywhere]">
              {username}
            </h1>
          </div>
        </div>
        {solves && (
          <dl className="grid shrink-0 grid-cols-3 divide-x">
            {metrics.map(({ label, value, icon: Icon }) => (
              <div key={label} className="px-2 text-center sm:px-5">
                <dt className="flex items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Icon className="size-3.5 text-primary" />
                  {label}
                </dt>
                <dd className="mt-1 text-xl font-semibold tabular-nums">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {editable && <EditAccount user={user} />}
      {!solves ? (
        <Card className="p-6 text-sm">
          Profile data is unavailable. Try refreshing the page.
        </Card>
      ) : !solves.length ? (
        <Card className="items-center gap-2 px-4 py-12 text-center">
          <CircleCheck className="mb-2 size-7 text-primary" />
          <h2 className="font-semibold">No solves yet</h2>
          <p className="text-sm text-muted-foreground">
            Points and solve history will appear here after the first solve.
          </p>
        </Card>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-[1.1fr_1fr]">
          <p>
            {solves.length} solves ·{' '}
            {solves.reduce((sum, s) => sum + s.points, 0)} points from solves
          </p>
          <PointsTimeGraph solves={solves} />
          <SolveHistory solves={solves} />
        </div>
      )}
    </section>
  );
}
