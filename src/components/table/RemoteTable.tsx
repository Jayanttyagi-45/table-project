"use client";

import { useEffect, useMemo, useState } from "react";

import type { ColumnDef, SortState } from "@/types/table";
import type { RemoteTableResponse, TableFeatures } from "@/types/remote-table";
import { DataTable } from "@/components/table/DataTable";
import { Pagination } from "@/components/table/Pagination";

function toQuery(params: Record<string, string | number | undefined>) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined) continue;
    sp.set(k, String(v));
  }
  return sp.toString();
}

function parseIntParam(value: string | null, fallback: number) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

async function readJsonSafe(res: Response): Promise<unknown | null> {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function getRestApiErrorMessage(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  if (!("error" in payload)) return null;
  const msg = (payload as { error?: unknown }).error;
  return typeof msg === "string" && msg.trim().length > 0 ? msg : null;
}

export function RemoteTable<T extends { id: string | number }>({
  endpoint,
  columns,
  title,
  features,
  emptyMessage = "No results.",
}: {
  endpoint: string;
  columns: ColumnDef<T>[];
  title?: string;
  features?: TableFeatures;
  emptyMessage?: string;
}) {
  const enableSearch = features?.search?.enabled ?? true;
  const searchPlaceholder = features?.search?.placeholder ?? "Search…";
  const paginationEnabled = features?.pagination?.enabled ?? true;
  const pageSizes = features?.pagination?.pageSizes ?? [10, 20, 50];

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(pageSizes[0] ?? 10);
  const [sort, setSort] = useState<SortState>(null);
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [rows, setRows] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Debounce search.
  useEffect(() => {
    if (!enableSearch) return;
    const t = setTimeout(() => {
      setDebouncedSearch(searchText);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [enableSearch, searchText]);

  useEffect(() => {
    const controller = new AbortController();
    async function run() {
      setLoading(true);
      setError(null);
      try {
        const qs = toQuery({
          page: paginationEnabled ? page : 1,
          pageSize: paginationEnabled ? pageSize : 100,
          q: enableSearch ? debouncedSearch : undefined,
          sortKey: sort?.key ?? undefined,
          sortDir: sort?.dir ?? undefined,
        });
        const res = await fetch(`${endpoint}?${qs}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        const json = await readJsonSafe(res);
        if (!res.ok) {
          const apiError = getRestApiErrorMessage(json);
          throw new Error(apiError ?? "Request failed.");
        }
        if (!json || typeof json !== "object" || !("data" in json) || !("total" in json)) {
          throw new Error("Invalid server response.");
        }
        const ok = json as RemoteTableResponse<T>;
        setRows(Array.isArray(ok.data) ? ok.data : []);
        setTotal(typeof ok.total === "number" ? ok.total : 0);
      } catch (e) {
        if (controller.signal.aborted) return;
        if (e instanceof DOMException && e.name === "AbortError") return;
        setError(e instanceof Error ? e.message : "Request failed.");
        setRows([]);
        setTotal(0);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    run();
    return () => controller.abort();
  }, [endpoint, page, pageSize, sort, enableSearch, debouncedSearch, paginationEnabled]);

  const tableColumns = useMemo(() => columns, [columns]);

  return (
    <div className="flex-1 bg-zinc-50">
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        {title ? (
          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
              {title}
            </h1>
          </div>
        ) : null}

        {enableSearch ? (
          <div className="mb-4">
            <input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full max-w-xl rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
            />
          </div>
        ) : null}

        <div className="mb-4">{error ? <div className="text-sm text-red-700">{error}</div> : null}</div>

        <DataTable<T>
          columns={tableColumns}
          rows={rows}
          loading={loading}
          sort={sort}
          onSortChange={
            (next) => {
              setSort(next);
              setPage(1);
            }
          }
          emptyMessage={emptyMessage}
        />

        {paginationEnabled ? (
          <div className="mt-4 rounded-xl border border-zinc-200 bg-white p-4">
            <Pagination
              page={page}
              pageSize={pageSize}
              total={total}
              pageSizeOptions={pageSizes}
              onPageChange={(p) => setPage(p)}
              onPageSizeChange={(ps) => {
                setPageSize(ps);
                setPage(1);
              }}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}

