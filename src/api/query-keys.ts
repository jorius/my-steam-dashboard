export const queryKeys = {
  ownedGames: (steamId: string) => ["ownedGames", steamId] as const,
  playerSummary: (steamId: string) => ["playerSummary", steamId] as const,
  playerAchievements: (steamId: string, appId: number) => ["playerAchievements", steamId, appId] as const,
  gameSchema: (appId: number) => ["gameSchema", appId] as const,
  globalAchievements: (appId: number) => ["globalAchievements", appId] as const,
  playerSummaries: (steamIds: string[]) => ["playerSummaries", ...steamIds] as const,
  appDetails: (appId: number) => ["appDetails", appId] as const,
};
