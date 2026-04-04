import { type InputHTMLAttributes } from "react";
import { Label } from "./Label";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Input({ label, className = "", ...props }: InputProps) {
  return (
    <div className={className}>
      {label && <Label className="mb-1 block">{label}</Label>}
      <input
        className="w-full bg-nothing-surface border border-nothing-border-default text-nothing-text-primary px-3 py-2.5 font-body text-sm outline-none placeholder:text-nothing-text-dim focus:border-nothing-text-muted transition-colors"
        {...props}
      />
    </div>
  );
}
