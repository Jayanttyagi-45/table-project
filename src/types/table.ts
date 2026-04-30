import type { ReactNode } from "react";

export type SortDir = "asc" | "desc";

export type SortState = { key: string; dir: SortDir } | null;

export type ColumnDef<T> = {
  key: string;
  header: ReactNode;
  sortable?: boolean;
  sticky?: "left" | "right";
  className?: string;
  headerClassName?: string;
  cell: (row: T) => ReactNode;
};

