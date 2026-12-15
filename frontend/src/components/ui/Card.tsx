import type { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = "", ...props }: CardProps) {
  return (
    <div
      className={`rounded-lg border border-black/15 bg-white p-5 shadow-card transition-all duration-200 dark:border-white/10 dark:bg-surface-darkCard dark:shadow-card-dark ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
