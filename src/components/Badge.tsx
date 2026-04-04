interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "accent" | "active" | "muted";
  dotted?: boolean;
  className?: string;
}

const variants = {
  default: "text-nothing-text-muted border-nothing-border-default",
  accent: "text-nothing-accent border-nothing-accent",
  active: "text-nothing-bg bg-nothing-text-primary border-nothing-text-primary",
  muted: "text-nothing-text-dim border-nothing-border-default",
};

export function Badge({ children, variant = "default", dotted = false, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-block font-mono text-[11px] px-2.5 py-0.5 border ${dotted ? "border-dotted" : "border-solid"} ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
