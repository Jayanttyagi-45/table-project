import { Suspense } from "react";
import { EmployeesTable } from "@/features/employees/EmployeesTable";

export default function EmployeesPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-zinc-600">Loading…</div>}>
      <EmployeesTable />
    </Suspense>
  );
}

