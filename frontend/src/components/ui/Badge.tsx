import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  tone?: "indigo" | "emerald" | "amber" | "slate";
}

export function Badge({ children, tone = "slate" }: BadgeProps) {
  const styles = {
    indigo: "bg-brand-50 text-brand-700 border-brand-100",
    emerald: "bg-teal-50 text-teal-800 border-teal-100",
    amber: "bg-amber-50 text-amber-800 border-amber-200",
    slate: "bg-surface-muted text-slate-700 border-surface-border",
  }[tone];

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles}`}
    >
      {children}
    </span>
  );
}
