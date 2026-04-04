import { Text } from "./Text";

export function EmptyState({ message, className = "" }: { message: string; className?: string }) {
  return (
    <div className={`flex items-center justify-center py-16 ${className}`}>
      <Text muted>{message}</Text>
    </div>
  );
}
