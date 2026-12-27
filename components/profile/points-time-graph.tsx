'use client';
import { Card } from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import type { SolveHistory } from '@/lib/types/profile';

export default function PointsTimeGraph({
  solves,
}: {
  solves: SolveHistory[];
}) {
  let points = 0;
  const data = [
    { solve: 0, name: 'Start', points: 0 },
    ...solves
      .slice()
      .reverse()
      .map((s, i) => ({
        solve: i + 1,
        name: s.challengeName,
        points: (points += s.points),
      })),
  ];
  return (
    <Card className="min-w-0 gap-4 p-5">
      <div>
        <h2 className="font-semibold">Points earned</h2>
        <p className="text-sm text-muted-foreground">
          Running total after each solve
        </p>
      </div>
      <ChartContainer
        className="aspect-auto h-52 w-full lg:h-[22rem]"
        config={{ points: { label: 'Points', color: 'var(--primary)' } }}
      >
        <AreaChart
          data={data}
          margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="profilePoints" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.32} />
              <stop
                offset="100%"
                stopColor="var(--primary)"
                stopOpacity={0.01}
              />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="solve"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={16}
          />
          <YAxis
            width={44}
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                labelFormatter={(_, payload) => payload[0]?.payload.name}
              />
            }
          />
          <Area
            dataKey="points"
            stroke="var(--primary)"
            strokeWidth={2}
            fill="url(#profilePoints)"
            dot={data.length <= 18}
            isAnimationActive={false}
          />
        </AreaChart>
      </ChartContainer>
    </Card>
  );
}
