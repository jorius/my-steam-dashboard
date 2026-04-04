import { type ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
}

const variants = {
  primary:
    "bg-nothing-text-primary text-nothing-bg border border-transparent hover:opacity-90",
  secondary:
    "bg-transparent text-nothing-text-primary border border-nothing-text-primary hover:opacity-80",
  danger:
    "bg-transparent text-nothing-accent border border-nothing-accent hover:opacity-80",
  ghost:
    "bg-transparent text-nothing-text-muted border border-dotted border-nothing-border-default hover:text-nothing-text-primary",
};

export function Button({ variant = "primary", className = "", children, ...props }: ButtonProps) {
  return (
    <button
      className={`px-6 py-2.5 font-heading text-[13px] font-semibold uppercase tracking-[2px] transition-opacity disabled:opacity-40 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
