import { type InputHTMLAttributes } from "react";

export function SearchBar({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type="search"
      className={`bg-nothing-surface border border-nothing-border-default text-nothing-text-primary px-3 py-1.5 font-body text-sm outline-none placeholder:text-nothing-text-dim focus:border-nothing-text-muted transition-colors ${className}`}
      {...props}
    />
  );
}
