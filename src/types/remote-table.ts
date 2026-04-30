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
  search?: { enabled: boolean; placeholder?: string };
  pagination?: { enabled: boolean; pageSizes?: number[] };
};

