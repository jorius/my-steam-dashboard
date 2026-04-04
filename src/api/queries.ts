import { useQuery } from "@tanstack/react-query";
import { SteamClient } from "./steam-client";
import { queryKeys } from "./query-keys";
import { useUserStore } from "../stores/user-store";

function useSteamClient(): SteamClient {
  const { steamApiKey, steamId, proxyUrl } = useUserStore();
  return new SteamClient({ apiKey: steamApiKey, steamId, proxyUrl });
}

export function useOwnedGames() {
  const client = useSteamClient();
  const steamId = useUserStore((s) => s.steamId);
  return useQuery({
    queryKey: queryKeys.ownedGames(steamId),
    queryFn: () => client.getOwnedGames(),
    staleTime: 30 * 60 * 1000,
  });
}

export function usePlayerSummary() {
  const client = useSteamClient();
  const steamId = useUserStore((s) => s.steamId);
  return useQuery({
    queryKey: queryKeys.playerSummary(steamId),
    queryFn: () => client.getPlayerSummary(),
    staleTime: 5 * 60 * 1000,
  });
}

export function usePlayerAchievements(appId: number) {
  const client = useSteamClient();
  const steamId = useUserStore((s) => s.steamId);
  return useQuery({
    queryKey: queryKeys.playerAchievements(steamId, appId),
    queryFn: () => client.getPlayerAchievements(appId),
    staleTime: 15 * 60 * 1000,
    enabled: appId > 0,
  });
}

export function useGameSchema(appId: number) {
  const client = useSteamClient();
  return useQuery({
    queryKey: queryKeys.gameSchema(appId),
    queryFn: () => client.getGameSchema(appId),
    staleTime: 60 * 60 * 1000,
    enabled: appId > 0,
  });
}

export function useGlobalAchievements(appId: number) {
  const client = useSteamClient();
  return useQuery({
    queryKey: queryKeys.globalAchievements(appId),
    queryFn: () => client.getGlobalAchievements(appId),
    staleTime: 30 * 60 * 1000,
    enabled: appId > 0,
  });
}

export function usePlayerSummaries(steamIds: string[]) {
  const client = useSteamClient();
  return useQuery({
    queryKey: queryKeys.playerSummaries(steamIds),
    queryFn: () => client.getPlayerSummaries(steamIds),
    staleTime: 5 * 60 * 1000,
    enabled: steamIds.length > 0,
  });
}
