import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  tone?: "indigo" | "emerald" | "amber" | "slate";
}

export function Badge({ children, tone = "slate" }: BadgeProps) {
  const styles = {
    indigo:
      "bg-brand-50 text-brand-700 border-brand-200 dark:bg-brand-600/20 dark:text-orange-300 dark:border-brand-500/30",
    emerald:
      "bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-600/20 dark:text-teal-300 dark:border-teal-500/30",
    amber:
      "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
    slate:
      "bg-black/5 text-slate-700 border-black/10 dark:bg-white/5 dark:text-zinc-300 dark:border-white/15",
  }[tone];

  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[11px] font-medium ${styles}`}
    >
      {children}
    </span>
  );
}
