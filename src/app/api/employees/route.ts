import { NextResponse } from "next/server";

import type { Employee } from "@/types/employee";

type SortKey = keyof Employee;
type SortDir = "asc" | "desc";

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function toInt(value: string | null, fallback: number) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

function safeSortKeyOrNull(value: string | null): SortKey | null {
  if (value == null) return null;
  const v = value.trim();
  if (v.length === 0) return null;
  const allowed: SortKey[] = [
    "name",
    "email",
    "phone",
    "department",
    "company",
    "city",
  ];
  return (allowed as string[]).includes(v) ? (v as SortKey) : null;
}

function safeSortDir(value: string | null): SortDir {
  return value === "desc" ? "desc" : "asc";
}

function compare(a: string, b: string) {
  return a.localeCompare(b, undefined, { sensitivity: "base", numeric: true });
}

function normalizeQuery(q: string | null) {
  const v = (q ?? "").trim();
  return v.length === 0 ? null : v.toLowerCase();
}

async function fetchEmployeesFromDummyApi(): Promise<Employee[]> {
  const base = process.env.DUMMY_API_BASE_URL?.trim() || "https://dummyjson.com";
  const url = `${base.replace(/\/+$/, "")}/users?limit=100`;
  const res = await fetch(url, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("UPSTREAM_FAILED");
  }

  const json = (await res.json()) as {
    users: Array<{
      id: number;
      firstName?: string;
      lastName?: string;
      email?: string;
      phone?: string;
      company?: { name?: string; department?: string };
      address?: { city?: string };
    }>;
  };

  return (json.users ?? []).map((u) => {
    const name = `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim() || `User ${u.id}`;
    return {
      id: String(u.id),
      name,
      email: u.email ?? "—",
      phone: u.phone ?? "—",
      department: u.company?.department ?? "General",
      company: u.company?.name ?? "—",
      city: u.address?.city ?? "—",
    };
  });
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, toInt(searchParams.get("page"), 1));
    const pageSize = Math.min(
      50,
      Math.max(10, toInt(searchParams.get("pageSize"), 10)),
    );
    const q = normalizeQuery(searchParams.get("q"));
    const sortKey = safeSortKeyOrNull(searchParams.get("sortKey"));
    const sortDir = sortKey ? safeSortDir(searchParams.get("sortDir")) : null;

    let employees = await fetchEmployeesFromDummyApi();
    if (q) {
      employees = employees.filter((e) => {
        const haystack = [e.name, e.email].join(" ").toLowerCase();
        return haystack.includes(q);
      });
    }
    if (sortKey && sortDir) {
      employees.sort((a, b) => {
        const v = compare(String(a[sortKey]), String(b[sortKey]));
        return sortDir === "asc" ? v : -v;
      });
    }

    const total = employees.length;
    const start = (page - 1) * pageSize;
    const data = employees.slice(start, start + pageSize);

    return NextResponse.json({
      data,
      total,
      page,
      pageSize,
      q: q ?? "",
      sortKey: sortKey ?? "",
      sortDir: sortDir ?? "",
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UPSTREAM_FAILED") {
      return jsonError("Employee service is temporarily unavailable.", 502);
    }
    return jsonError("Unable to load employees.", 500);
  }
}

