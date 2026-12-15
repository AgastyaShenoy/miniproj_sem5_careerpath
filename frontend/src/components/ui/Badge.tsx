import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  tone?: "indigo" | "emerald" | "amber" | "slate";
}

export function Badge({ children, tone = "slate" }: BadgeProps) {
  const styles = {
    indigo:
      "bg-brand-50 text-brand-700 border-brand-100 dark:bg-brand-900/40 dark:text-orange-200 dark:border-brand-700/40",
    emerald:
      "bg-teal-50 text-teal-800 border-teal-100 dark:bg-teal-800/30 dark:text-teal-200 dark:border-teal-700/40",
    amber:
      "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800/40",
    slate:
      "bg-surface-muted text-slate-700 border-surface-border dark:bg-surface-darkMuted dark:text-stone-300 dark:border-surface-darkBorder",
  }[tone];

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles}`}
    >
      {children}
    </span>
  );
}
