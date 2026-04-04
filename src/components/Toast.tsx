import { useEffect } from "react";

interface ToastProps {
  message: string;
  variant?: "info" | "error";
  onClose: () => void;
  duration?: number;
}

export function Toast({ message, variant = "info", onClose, duration = 3000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 border px-4 py-3 font-mono text-sm ${
        variant === "error"
          ? "border-nothing-accent text-nothing-accent bg-nothing-surface"
          : "border-nothing-border-default text-nothing-text-primary bg-nothing-surface"
      }`}
    >
      {message}
    </div>
  );
}
