import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const styles = {
    primary:
      "bg-brand-600 text-white shadow-sm hover:bg-brand-700 active:scale-[0.98] disabled:opacity-50",
    secondary:
      "border border-surface-border bg-white text-slate-800 shadow-sm hover:bg-surface-muted active:scale-[0.98] disabled:opacity-50 dark:border-surface-darkBorder dark:bg-surface-darkCard dark:text-[#f5f4ec] dark:hover:bg-surface-darkMuted",
    outline:
      "border border-surface-border bg-white text-slate-800 shadow-sm hover:bg-surface-muted active:scale-[0.98] disabled:opacity-50 dark:border-surface-darkBorder dark:bg-surface-darkCard dark:text-[#f5f4ec] dark:hover:bg-surface-darkMuted",
    ghost:
      "text-slate-600 hover:bg-surface-muted hover:text-slate-900 active:scale-[0.98] dark:text-stone-300 dark:hover:bg-surface-darkMuted dark:hover:text-white",
  }[variant];

  const sizeStyles = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-5 py-2.5 text-base",
  }[size];

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-surface-darkCanvas ${sizeStyles} ${styles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
