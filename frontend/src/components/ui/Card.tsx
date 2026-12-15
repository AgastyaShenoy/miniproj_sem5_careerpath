import type { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = "", ...props }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-transparent bg-white p-5 shadow-card transition-shadow duration-200 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
