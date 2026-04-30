"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Copy, Eye, MoreVertical, Trash2 } from "lucide-react";

import type { Employee } from "@/types/employee";

export function EmployeeActions({ employee }: { employee: Employee }) {
  const [open, setOpen] = useState(false);
  const buttonId = useId();
  const menuId = `${buttonId}-menu`;
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);

  const onCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(employee.email);
    } catch {
      window.prompt("Copy email:", employee.email);
    }
  }, [employee.email]);

  const onView = useCallback(() => {
    const text = [
      `Name: ${employee.name}`,
      `Email: ${employee.email}`,
      `Phone: ${employee.phone}`,
      `Department: ${employee.department}`,
      `Company: ${employee.company}`,
      `City: ${employee.city}`,
    ].join("\n");
    window.alert(text);
  }, [employee]);

  const onDelete = useCallback(() => {
    const ok = window.confirm(`Delete ${employee.name}? (demo only)`);
    if (!ok) return;
    window.alert("No backend delete endpoint yet. This is a UI demo action.");
  }, [employee.name]);

  useEffect(() => {
    if (!open) return;
    function onDocPointerDown(e: PointerEvent) {
      const btn = buttonRef.current;
      const menu = menuRef.current;
      if (!btn && !menu) return;
      if (!(e.target instanceof Node)) return;
      const clickedInBtn = btn ? btn.contains(e.target) : false;
      const clickedInMenu = menu ? menu.contains(e.target) : false;
      if (!clickedInBtn && !clickedInMenu) setOpen(false);
    }
    function onDocKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onDocPointerDown);
    document.addEventListener("keydown", onDocKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onDocPointerDown);
      document.removeEventListener("keydown", onDocKeyDown);
    };
  }, [open]);

  const itemClass =
    "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-zinc-50";

  return (
    <div className="relative flex justify-end">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => {
          if (open) {
            setOpen(false);
            return;
          }
          const btn = buttonRef.current;
          if (!btn) return;
          const r = btn.getBoundingClientRect();
          const width = 176;
          const gap = 8;
          const viewportW = window.innerWidth;
          let left = r.right - width;
          left = Math.max(8, Math.min(left, viewportW - width - 8));
          setMenuPos({ top: r.bottom + gap, left });
          setOpen(true);
        }}
        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
        title="Actions"
      >
        <MoreVertical className="h-4 w-4" aria-hidden="true" />
        <span className="sr-only">Open actions</span>
      </button>

      {open && menuPos
        ? createPortal(
            <div
              ref={menuRef}
              id={menuId}
              role="menu"
              aria-labelledby={buttonId}
              className="fixed z-9999 w-44 rounded-xl border border-zinc-200 bg-white p-1 shadow-lg"
              style={{ top: menuPos.top, left: menuPos.left }}
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onView();
                }}
                className={itemClass}
              >
                <Eye className="h-4 w-4 text-zinc-600" aria-hidden="true" />
                View
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onCopyEmail();
                }}
                className={itemClass}
              >
                <Copy className="h-4 w-4 text-zinc-600" aria-hidden="true" />
                Copy email
              </button>
              <div className="my-1 h-px bg-zinc-100" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onDelete();
                }}
                className={[itemClass, "text-red-700 hover:bg-red-50"].join(" ")}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete
              </button>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

