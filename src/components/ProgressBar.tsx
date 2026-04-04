interface ProgressBarProps {
  value: number; // 0-100
  variant?: "default" | "accent";
  className?: string;
}

export function ProgressBar({ value, variant = "default", className = "" }: ProgressBarProps) {
  const fillColor = variant === "accent" ? "bg-nothing-accent" : "bg-nothing-text-primary";
  return (
    <div className={`h-0.5 bg-nothing-elevated ${className}`}>
      <div
        className={`h-full transition-all ${fillColor}`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
