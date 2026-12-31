import { Button } from './button';
export function Pager({
  page,
  total,
  go,
  unknown = false,
}: {
  page: number;
  total: number;
  go: (n: number) => void;
  unknown?: boolean;
}) {
  if (total <= 1 && page === 1) return null;
  const current = Math.min(total, page);
  return (
    <nav
      aria-label="Pagination"
      className="my-5 flex flex-wrap justify-center gap-2 items-center"
    >
      <Button
        variant="outline"
        aria-label="Previous page"
        disabled={current <= 1}
        onClick={() => go(current - 1)}
      >
        Previous
      </Button>
      <span aria-live="polite" aria-current="page">
        {current}
        {!unknown && ' / ' + total}
      </span>
      <Button
        variant="outline"
        aria-label="Next page"
        disabled={current >= total}
        onClick={() => go(current + 1)}
      >
        Next
      </Button>
    </nav>
  );
}
