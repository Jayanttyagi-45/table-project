"use client";

import type { ColumnDef } from "@/types/table";

export function TableSkeleton<T>({
  columns,
  rows = 8,
}: {
  columns: ColumnDef<T>[];
  rows?: number;
}) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <tr
          key={`sk-${rowIdx}`}
          className={rowIdx % 2 === 0 ? "bg-white" : "bg-zinc-50"}
          aria-hidden="true"
        >
          {columns.map((col, colIdx) => {
            const stickySide = col.sticky;
            const rowBg = rowIdx % 2 === 0 ? "bg-white" : "bg-zinc-50";
            return (
              <td
                key={`${col.key}-${colIdx}`}
                className={[
                  "border-b border-zinc-100 px-4 py-3",
                  stickySide === "left"
                    ? `sticky left-0 z-20 ${rowBg} shadow-[1px_0_0_0_rgba(0,0,0,0.06)]`
                    : "",
                  stickySide === "right"
                    ? `sticky right-0 z-20 ${rowBg} shadow-[-1px_0_0_0_rgba(0,0,0,0.06)]`
                    : "",
                  col.className ?? "",
                ].join(" ")}
              >
                <div className="h-4 w-full animate-pulse rounded bg-zinc-200" />
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );
}

