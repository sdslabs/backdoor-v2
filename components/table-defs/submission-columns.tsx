import { ColumnDef } from '@tanstack/react-table';
import { Submission, SubmissionResp } from '@/lib/types';

export const submissionColumns: ColumnDef<Submission>[] = [
  {
    accessorKey: 'username',
    header: 'Player',
  },
  {
    accessorKey: 'name',
    header: 'Challenge',
  },
  {
    accessorKey: 'correct',
    header: 'Result',
    filterFn: 'equals',
    cell: ({ row }) => (row.original.correct ? 'Solved' : 'Unsolved'),
  },
  {
    accessorKey: 'solvedAt',
    header: 'Solved (UTC)',
    cell: ({ row }) =>
      row.original.correct && Number.isFinite(row.original.solvedAt.getTime())
        ? row.original.solvedAt.toUTCString()
        : '—',
  },
  { accessorKey: 'category', header: 'Category' },
  {
    accessorKey: 'points',
    header: 'Challenge value',
  },
  {
    accessorKey: 'tags',
    header: 'Tags',
    cell: ({ row }) => {
      const tags = row.getValue('tags') as string[];
      return (
        <div className="flex gap-1">
          {tags.map((tag) => (
            <span key={tag} className="text-xs bg-secondary px-2 py-1 rounded">
              {tag}
            </span>
          ))}
        </div>
      );
    },
  },
];
