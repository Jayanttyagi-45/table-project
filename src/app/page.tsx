import Link from "next/link";

export default function Home() {
  return (
    <main className="flex-1 bg-zinc-50">
      <div className="mx-auto w-full max-w-4xl px-4 py-16">
        <div className="rounded-2xl border border-zinc-200 bg-white p-8">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
            Table demo (Employee Portal)
          </h1>
          <p className="mt-2 text-zinc-600">
            Reusable table with sorting + pagination, backed by a dummy API.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/employees"
              className="inline-flex items-center justify-center rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
            >
              Open Employee Portal
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
