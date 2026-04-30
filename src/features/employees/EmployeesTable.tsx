"use client";

import type { Employee } from "@/types/employee";
import type { ColumnDef } from "@/types/table";
import { RemoteTable } from "@/components/table/RemoteTable";
import { EmployeeActions } from "@/features/employees/components/EmployeeActions";

const columns: ColumnDef<Employee>[] = [
  {
    key: "name",
    header: "Employee",
    sortable: true,
    sticky: "left",
    cell: (e) => <div className="font-medium text-zinc-900">{e.name}</div>,
  },
  {
    key: "email",
    header: "Email",
    className: "min-w-[240px]",
    sortable: true,
    cell: (e) => (
      <a className="text-zinc-900 hover:underline" href={`mailto:${e.email}`}>
        {e.email}
      </a>
    ),
  },
  {
    key: "phone",
    header: "Phone",
    sortable: false,
    className: "min-w-[340px]",
    cell: (e) => <span className="tabular-nums">{e.phone}</span>,
  },
  { key: "department", header: "Department", sortable: false, cell: (e) => e.department },
  { key: "company", header: "Company", sortable: false, cell: (e) => e.company },
  { key: "city", header: "City", sortable: false, cell: (e) => e.city },
  {
    key: "actions",
    header: "Actions",
    sortable: false,
    sticky: "right",
    headerClassName: "text-right",
    className: "text-right",
    cell: (e) => <EmployeeActions employee={e} />,
  },
];

export function EmployeesTable() {
  return (
    <RemoteTable<Employee>
      endpoint="/api/employees"
      title="Employee Portal"
      columns={columns}
      features={{
        search: { enabled: true, placeholder: "Search employees…" },
        pagination: { enabled: true, pageSizes: [10, 20, 50] },
      }}
    />
  );
}

