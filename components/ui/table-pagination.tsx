import { Pager } from './pager';
import type { Table } from '@tanstack/react-table';
export function TablePagination<T>({
  table,
  unknown,
}: {
  table: Table<T>;
  unknown?: boolean;
}) {
  return (
    <Pager
      page={table.getState().pagination.pageIndex + 1}
      total={table.getPageCount()}
      go={(n) => table.setPageIndex(n - 1)}
      unknown={unknown}
    />
  );
}
