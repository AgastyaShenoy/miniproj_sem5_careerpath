import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  tone?: "indigo" | "emerald" | "amber" | "slate";
}

export function Badge({ children, tone = "slate" }: BadgeProps) {
  const styles = {
    indigo: "bg-indigo-50 text-indigo-700 border-indigo-200",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
    slate: "bg-slate-100 text-slate-700 border-slate-200",
  }[tone];

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles}`}
    >
      {children}
    </span>
  );
}
