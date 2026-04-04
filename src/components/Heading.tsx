import { type ReactNode } from "react";

type Level = "h1" | "h2" | "h3" | "h4";

const sizes: Record<Level, string> = {
  h1: "text-3xl font-bold tracking-tight",
  h2: "text-2xl font-semibold tracking-tight",
  h3: "text-lg font-medium",
  h4: "text-base font-medium",
};

export function Heading({ level = "h2", children, className = "" }: { level?: Level; children: ReactNode; className?: string }) {
  const Tag = level;
  return <Tag className={`font-heading text-nothing-text-primary ${sizes[level]} ${className}`}>{children}</Tag>;
}
