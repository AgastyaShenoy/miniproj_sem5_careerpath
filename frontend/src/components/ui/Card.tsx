import type { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = "", ...props }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-transparent bg-white p-6 shadow-card transition-all duration-200 dark:bg-surface-darkCard dark:shadow-card-dark ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
