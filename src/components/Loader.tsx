export function Loader({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center py-12 ${className}`}>
      <div className="font-mono text-sm text-nothing-text-muted animate-pulse">Loading...</div>
    </div>
  );
}
