import { ColumnDef } from '@tanstack/react-table';
import { LeaderboardEntry } from '@/lib/types';

export const leaderboardColumns: ColumnDef<LeaderboardEntry>[] = [
  {
    accessorKey: 'rank',
    header: () => <div className="text-center">Rank</div>,
    cell: ({ row }) => (
      <div className="text-center">{row.getValue('rank')}</div>
    ),
  },
  {
    accessorKey: 'playerId',
    header: 'Player',
    cell: ({ row }) => (
      <a
        className="underline"
        href={'/profile/' + encodeURIComponent(row.original.playerId)}
      >
        {row.original.playerId}
      </a>
    ),
  },
  {
    accessorKey: 'totalPoints',
    header: () => <div className="text-right">Points</div>,
    cell: ({ row }) => (
      <div className="text-right tabular-nums">{row.original.totalPoints}</div>
    ),
  },
];
