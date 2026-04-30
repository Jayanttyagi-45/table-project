"use client";

import { useCallback } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

import type { ColumnDef, SortState } from "@/types/table";
import { TableSkeleton } from "@/components/table/TableSkeleton";

function SortIcon({ state }: { state: "normal" | "asc" | "desc" }) {
  const cls = "h-4 w-4 text-zinc-500";
  if (state === "asc") return <ArrowUp className={cls} aria-hidden="true" />;
  if (state === "desc") return <ArrowDown className={cls} aria-hidden="true" />;
  return <ArrowUpDown className={cls} aria-hidden="true" />;
}

export function DataTable<T extends { id: string | number }>({
  columns,
  rows,
  loading = false,
  sort,
  onSortChange,
  emptyMessage = "No results.",
}: {
  columns: ColumnDef<T>[];
  rows: T[];
  loading?: boolean;
  sort: SortState;
  onSortChange?: (next: SortState) => void;
  emptyMessage?: string;
}) {
  const onHeaderClick = useCallback(
    (col: ColumnDef<T>) => {
      if (!col.sortable || !onSortChange) return;
      const isActive = sort?.key === col.key;
      const next: SortState = !isActive
        ? { key: col.key, dir: "asc" }
        : sort?.dir === "asc"
          ? { key: col.key, dir: "desc" }
          : null;
      onSortChange(next);
    },
    [onSortChange, sort],
  );

  return (
    <div className="w-full rounded-xl border border-zinc-200 bg-white">
      <div className="w-full overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-0">
        <thead className="bg-zinc-50">
          <tr>
            {columns.map((col) => {
              const active = sort?.key === col.key;
              const stickySide = col.sticky;
              const ariaSort =
                col.sortable && active
                  ? sort?.dir === "asc"
                    ? ("ascending" as const)
                    : ("descending" as const)
                  : ("none" as const);

              return (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={ariaSort}
                  className={[
                    "sticky top-0 z-10 border-b border-zinc-200 px-4 py-3 text-left text-sm font-semibold text-zinc-900",
                    stickySide === "left"
                      ? "left-0 z-20 bg-zinc-50 shadow-[1px_0_0_0_rgba(0,0,0,0.06)]"
                      : "",
                    stickySide === "right"
                      ? "right-0 z-20 bg-zinc-50 shadow-[-1px_0_0_0_rgba(0,0,0,0.06)]"
                      : "",
                    col.headerClassName ?? "",
                  ].join(" ")}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => onHeaderClick(col)}
                      className="inline-flex items-center gap-2 rounded-md px-1 py-0.5 hover:bg-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
                    >
                      <span className="inline-flex items-center gap-2">
                        {col.header}
                      </span>
                      <span
                        className={[
                          "inline-flex items-center justify-center",
                          active ? "opacity-100" : "opacity-60",
                        ].join(" ")}
                      >
                        <SortIcon
                          state={
                            active ? (sort?.dir === "asc" ? "asc" : "desc") : "normal"
                          }
                        />
                      </span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-2">{col.header}</span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <TableSkeleton columns={columns} rows={8} />
          ) : rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-10 text-center text-sm text-zinc-600"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, idx) => (
              <tr
                key={row.id}
                className={idx % 2 === 0 ? "bg-white" : "bg-zinc-50"}
              >
                {columns.map((col) => {
                  const stickySide = col.sticky;
                  const rowBg = idx % 2 === 0 ? "bg-white" : "bg-zinc-50";
                  return (
                    <td
                      key={col.key}
                      className={[
                        "border-b border-zinc-100 px-4 py-3 text-sm text-zinc-800",
                        stickySide === "left"
                          ? `sticky left-0 z-20 ${rowBg} shadow-[1px_0_0_0_rgba(0,0,0,0.06)]`
                          : "",
                        stickySide === "right"
                          ? `sticky right-0 z-20 ${rowBg} shadow-[-1px_0_0_0_rgba(0,0,0,0.06)]`
                          : "",
                        col.className ?? "",
                      ].join(" ")}
                    >
                      {col.cell(row)}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
        </table>
      </div>
    </div>
  );
}

