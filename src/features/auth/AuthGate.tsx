import { type ReactNode } from "react";
import { useUserStore } from "../../stores/user-store";
import { ApiKeySetup } from "./ApiKeySetup";

export function AuthGate({ children }: { children: ReactNode }) {
  const apiKey = useUserStore((s) => s.steamApiKey);
  const steamId = useUserStore((s) => s.steamId);
  if (!apiKey || !steamId) {
    return <ApiKeySetup />;
  }
  return <>{children}</>;
}
