import { type ReactNode } from "react";

export function Label({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`font-mono text-[10px] uppercase tracking-[2px] text-nothing-text-muted ${className}`}>
      {children}
    </span>
  );
}
