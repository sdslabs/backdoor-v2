import type { Table } from '@tanstack/react-table';
import type { Submission } from '@/lib/types';
export default function SubmissionsActions({
  table,
}: {
  table: Table<Submission>;
}) {
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold">Challenge results</h2>
      <p>Latest result per player and challenge. Filters apply to this page.</p>
      <div className="flex flex-wrap gap-2">
        {['username', 'name'].map((id, i) => (
          <input
            key={id}
            type="search"
            className="rounded border p-2 max-w-full"
            aria-label={i ? 'Challenge' : 'Player'}
            placeholder={i ? 'Challenge' : 'Player'}
            onChange={(ev) =>
              table.getColumn(id)?.setFilterValue(ev.target.value)
            }
          />
        ))}
        <select
          aria-label="Result"
          className="bg-background border rounded p-2"
          onChange={(ev) =>
            table
              .getColumn('correct')
              ?.setFilterValue(
                ev.target.value === '' ? undefined : ev.target.value === 'yes'
              )
          }
        >
          <option value="">All results</option>
          <option value="yes">Solved</option>
          <option value="no">Unsolved</option>
        </select>
      </div>
    </div>
  );
}
