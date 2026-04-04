import type {
  OwnedGamesResponse,
  PlayerSummariesResponse,
  PlayerAchievementsResponse,
  GameSchemaResponse,
  GlobalAchievementsResponse,
} from "../types/steam";

interface SteamClientConfig {
  apiKey: string;
  steamId: string;
  proxyUrl: string;
}

export class SteamClient {
  private apiKey: string;
  private steamId: string;
  private proxyUrl: string;

  constructor(config: SteamClientConfig) {
    this.apiKey = config.apiKey;
    this.steamId = config.steamId;
    this.proxyUrl = config.proxyUrl.replace(/\/$/, "");
  }

  private async request<T>(path: string, params: Record<string, string> = {}): Promise<T> {
    const query = new URLSearchParams({
      key: this.apiKey,
      ...params,
      format: "json",
    }).toString();
    const url = `${this.proxyUrl}/${path}?${query}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Steam API error: ${res.status} ${res.statusText}`);
    }
    return res.json();
  }

  async getOwnedGames(): Promise<OwnedGamesResponse> {
    return this.request("IPlayerService/GetOwnedGames/v0001/", {
      steamid: this.steamId,
      include_appinfo: "1",
      include_played_free_games: "1",
    });
  }

  async getPlayerSummary(): Promise<PlayerSummariesResponse> {
    return this.request("ISteamUser/GetPlayerSummaries/v0002/", {
      steamids: this.steamId,
    });
  }

  async getPlayerAchievements(appId: number): Promise<PlayerAchievementsResponse> {
    return this.request("ISteamUserStats/GetPlayerAchievements/v0001/", {
      steamid: this.steamId,
      appid: String(appId),
    });
  }

  async getGameSchema(appId: number): Promise<GameSchemaResponse> {
    return this.request("ISteamUserStats/GetSchemaForGame/v2/", {
      appid: String(appId),
    });
  }

  async getGlobalAchievements(appId: number): Promise<GlobalAchievementsResponse> {
    return this.request("ISteamUserStats/GetGlobalAchievementPercentagesForApp/v0002/", {
      gameid: String(appId),
    });
  }

  async getPlayerSummaries(steamIds: string[]): Promise<PlayerSummariesResponse> {
    return this.request("ISteamUser/GetPlayerSummaries/v0002/", {
      steamids: steamIds.join(","),
    });
  }

  async validateKey(): Promise<{ valid: boolean; playerName: string | null }> {
    try {
      const data = await this.getPlayerSummary();
      const player = data.response.players[0];
      return { valid: true, playerName: player?.personaname ?? null };
    } catch {
      return { valid: false, playerName: null };
    }
  }
}
