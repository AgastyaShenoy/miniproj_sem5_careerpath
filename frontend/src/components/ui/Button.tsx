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
      "bg-brand-600 text-white shadow-sm hover:bg-brand-500 active:scale-[0.98] disabled:opacity-50",
    secondary:
      "border border-black/15 bg-white text-slate-900 hover:bg-surface-muted active:scale-[0.98] disabled:opacity-50 dark:border-white/20 dark:bg-surface-darkMuted dark:text-zinc-100 dark:hover:bg-white/10",
    outline:
      "border border-black/15 bg-white text-slate-900 hover:bg-surface-muted active:scale-[0.98] disabled:opacity-50 dark:border-white/20 dark:bg-surface-darkMuted dark:text-zinc-100 dark:hover:bg-white/10",
    ghost:
      "text-slate-600 hover:bg-black/5 hover:text-slate-900 active:scale-[0.98] dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-100",
  }[variant];

  const sizeStyles = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-5 py-2.5 text-base",
  }[size];

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-md font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 ${sizeStyles} ${styles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
