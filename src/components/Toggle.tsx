interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  className?: string;
}

export function Toggle({ checked, onChange, label, className = "" }: ToggleProps) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 items-center border border-nothing-border-default transition-colors ${
        checked ? "bg-nothing-text-primary" : "bg-nothing-surface"
      } ${className}`}
    >
      <span
        className={`inline-block h-3 w-3 transform transition-transform ${
          checked ? "translate-x-5 bg-nothing-bg" : "translate-x-1 bg-nothing-text-muted"
        }`}
      />
    </button>
  );
}
