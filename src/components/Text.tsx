import { type ReactNode } from "react";

export function Text({ children, muted = false, className = "" }: { children: ReactNode; muted?: boolean; className?: string }) {
  return (
    <p className={`font-body text-sm leading-relaxed ${muted ? "text-nothing-text-muted" : "text-nothing-text-secondary"} ${className}`}>
      {children}
    </p>
  );
}
