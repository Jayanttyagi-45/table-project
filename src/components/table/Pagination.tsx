"use client";

export function Pagination({
  page,
  pageSize,
  total,
  pageSizeOptions = [10, 20, 50],
  onPageChange,
  onPageSizeChange,
}: {
  page: number;
  pageSize: number;
  total: number;
  pageSizeOptions?: number[];
  onPageChange: (nextPage: number) => void;
  onPageSizeChange: (nextPageSize: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const canPrev = page > 1;
  const canNext = page < totalPages;

  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="text-sm text-zinc-700">
        Showing <span className="font-medium text-zinc-900">{from}</span>–
        <span className="font-medium text-zinc-900">{to}</span> of{" "}
        <span className="font-medium text-zinc-900">{total}</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="text-sm text-zinc-700">
          Page size{" "}
          <select
            className="ml-2 rounded-md border border-zinc-200 bg-white px-2 py-1 text-sm text-zinc-900"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => onPageChange(1)}
            className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-sm disabled:opacity-50"
          >
            First
          </button>
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => onPageChange(page - 1)}
            className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-sm disabled:opacity-50"
          >
            Prev
          </button>
          <span className="px-2 text-sm text-zinc-700">
            Page <span className="font-medium text-zinc-900">{page}</span> /{" "}
            <span className="font-medium text-zinc-900">{totalPages}</span>
          </span>
          <button
            type="button"
            disabled={!canNext}
            onClick={() => onPageChange(page + 1)}
            className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-sm disabled:opacity-50"
          >
            Next
          </button>
          <button
            type="button"
            disabled={!canNext}
            onClick={() => onPageChange(totalPages)}
            className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-sm disabled:opacity-50"
          >
            Last
          </button>
        </div>
      </div>
    </div>
  );
}

