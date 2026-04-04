import { describe, it, expect, vi, beforeEach } from "vitest";
import { SteamClient } from "../../api/steam-client";

const mockFetch = vi.fn();
(globalThis as Record<string, unknown>).fetch = mockFetch;

describe("SteamClient", () => {
  let client: SteamClient;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new SteamClient({
      apiKey: "TEST_KEY",
      steamId: "76561198012345678",
      proxyUrl: "https://proxy.example.com",
    });
  });

  it("fetches owned games through proxy", async () => {
    const mockResponse = {
      response: { game_count: 1, games: [{ appid: 440, name: "TF2", playtime_forever: 100, img_icon_url: "abc" }] },
    };
    mockFetch.mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(mockResponse) });

    const result = await client.getOwnedGames();

    expect(mockFetch).toHaveBeenCalledWith(
      "https://proxy.example.com/IPlayerService/GetOwnedGames/v0001/?key=TEST_KEY&steamid=76561198012345678&include_appinfo=1&include_played_free_games=1&format=json",
    );
    expect(result.response.games).toHaveLength(1);
    expect(result.response.games[0].name).toBe("TF2");
  });

  it("fetches player summary through proxy", async () => {
    const mockResponse = {
      response: { players: [{ steamid: "76561198012345678", personaname: "TestUser", avatarfull: "", profileurl: "", personastate: 1 }] },
    };
    mockFetch.mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(mockResponse) });

    const result = await client.getPlayerSummary();

    expect(mockFetch).toHaveBeenCalledWith(
      "https://proxy.example.com/ISteamUser/GetPlayerSummaries/v0002/?key=TEST_KEY&steamids=76561198012345678&format=json",
    );
    expect(result.response.players[0].personaname).toBe("TestUser");
  });

  it("fetches player achievements for a game", async () => {
    const mockResponse = {
      playerstats: { steamID: "123", gameName: "TF2", achievements: [{ apiname: "ach1", achieved: 1, unlocktime: 0 }], success: true },
    };
    mockFetch.mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(mockResponse) });

    const result = await client.getPlayerAchievements(440);

    expect(mockFetch).toHaveBeenCalledWith(
      "https://proxy.example.com/ISteamUserStats/GetPlayerAchievements/v0001/?key=TEST_KEY&steamid=76561198012345678&appid=440&format=json",
    );
    expect(result.playerstats.achievements).toHaveLength(1);
  });

  it("throws on non-ok response", async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 403, statusText: "Forbidden" });

    await expect(client.getOwnedGames()).rejects.toThrow("Steam API error: 403 Forbidden");
  });

  it("validates API key with a test call", async () => {
    const mockResponse = {
      response: { players: [{ steamid: "123", personaname: "User", avatarfull: "", profileurl: "", personastate: 0 }] },
    };
    mockFetch.mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(mockResponse) });

    const result = await client.validateKey();

    expect(result).toEqual({ valid: true, playerName: "User" });
  });

  it("returns invalid when validation fails", async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 403, statusText: "Forbidden" });

    const result = await client.validateKey();

    expect(result).toEqual({ valid: false, playerName: null });
  });
});
