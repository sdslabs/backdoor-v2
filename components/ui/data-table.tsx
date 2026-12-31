import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { flexRender, Table as TableType } from '@tanstack/react-table';

interface DataTableProps<T> {
  table: TableType<T>;
}

export function DataTable<T>({ table }: DataTableProps<T>) {
  return (
    <Table>
      <TableHeader className="bg-popover">
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id} className="bg-accent/50">
            {headerGroup.headers.map((header) => (
              <TableHead
                key={header.id}
                className="text-foreground font-bold py-3"
              >
                {flexRender(
                  header.column.columnDef.header,
                  header.getContext()
                )}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {!table.getRowModel().rows.length && (
          <TableRow>
            <TableCell colSpan={table.getVisibleLeafColumns().length}>
              No matching records. Clear filters or choose another page.
            </TableCell>
          </TableRow>
        )}
        {table.getRowModel().rows.map((row) => (
          <TableRow
            key={row.id}
            className={`border-none bg-muted rounded ${
              row.getIsSelected()
                ? 'bg-primary text-primary-foreground'
                : 'hover:bg-accent'
            }`}
          >
            {row.getVisibleCells().map((cell) => (
              <TableCell key={cell.id} className="py-4">
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
