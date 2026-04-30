import type { SortDir } from "@/types/table";

export type RemoteTableResponse<T> = {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  q?: string;
  sortKey: string;
  sortDir: SortDir | "";
};

export type TableFeatures = {
  /** Enables rendering the search input + sends `q` to API. */
  search?: { enabled: boolean; placeholder?: string };
  /** Enables pagination UI + sends page/pageSize to API. */
  pagination?: { enabled: boolean; pageSizes?: number[] };
};

