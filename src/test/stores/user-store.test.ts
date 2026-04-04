import { describe, it, expect, beforeEach } from "vitest";
import { useUserStore } from "../../stores/user-store";

describe("useUserStore", () => {
  beforeEach(() => {
    useUserStore.setState(useUserStore.getInitialState());
  });

  it("has correct initial state", () => {
    const state = useUserStore.getState();
    expect(state.steamApiKey).toBe("");
    expect(state.steamId).toBe("");
    expect(state.theme).toBe("dark");
    expect(state.language).toBe("en");
    expect(state.favorites).toEqual([]);
    expect(state.collections).toEqual({});
    expect(state.trackedGames).toEqual([]);
    expect(state.achievementNotes).toEqual({});
  });

  it("sets API key and Steam ID", () => {
    useUserStore.getState().setCredentials("MY_KEY", "76561198012345678");
    const state = useUserStore.getState();
    expect(state.steamApiKey).toBe("MY_KEY");
    expect(state.steamId).toBe("76561198012345678");
  });

  it("toggles theme", () => {
    expect(useUserStore.getState().theme).toBe("dark");
    useUserStore.getState().toggleTheme();
    expect(useUserStore.getState().theme).toBe("light");
    useUserStore.getState().toggleTheme();
    expect(useUserStore.getState().theme).toBe("dark");
  });

  it("sets language", () => {
    useUserStore.getState().setLanguage("es");
    expect(useUserStore.getState().language).toBe("es");
  });

  it("toggles favorite", () => {
    useUserStore.getState().toggleFavorite("440");
    expect(useUserStore.getState().favorites).toEqual(["440"]);
    useUserStore.getState().toggleFavorite("440");
    expect(useUserStore.getState().favorites).toEqual([]);
  });

  it("manages collections", () => {
    useUserStore.getState().createCollection("backlog", "Backlog");
    expect(useUserStore.getState().collections).toEqual({ backlog: { name: "Backlog", gameIds: [] } });
    useUserStore.getState().addToCollection("backlog", "440");
    expect(useUserStore.getState().collections.backlog.gameIds).toEqual(["440"]);
    useUserStore.getState().removeFromCollection("backlog", "440");
    expect(useUserStore.getState().collections.backlog.gameIds).toEqual([]);
    useUserStore.getState().deleteCollection("backlog");
    expect(useUserStore.getState().collections).toEqual({});
  });

  it("toggles tracked game", () => {
    useUserStore.getState().toggleTrackedGame("730");
    expect(useUserStore.getState().trackedGames).toEqual(["730"]);
    useUserStore.getState().toggleTrackedGame("730");
    expect(useUserStore.getState().trackedGames).toEqual([]);
  });

  it("sets and deletes achievement notes", () => {
    useUserStore.getState().setAchievementNote("440", "ach1", "Do X then Y");
    expect(useUserStore.getState().achievementNotes).toEqual({ "440": { ach1: "Do X then Y" } });
    useUserStore.getState().setAchievementNote("440", "ach1", "");
    expect(useUserStore.getState().achievementNotes).toEqual({ "440": {} });
  });

  it("sets proxy URL", () => {
    useUserStore.getState().setProxyUrl("https://my-proxy.com");
    expect(useUserStore.getState().proxyUrl).toBe("https://my-proxy.com");
  });

  it("exports user data", () => {
    useUserStore.getState().setCredentials("KEY", "123");
    useUserStore.getState().toggleFavorite("440");
    const exported = useUserStore.getState().exportData();
    expect(exported.steamApiKey).toBe("KEY");
    expect(exported.favorites).toEqual(["440"]);
  });

  it("imports user data", () => {
    useUserStore.getState().importData({
      steamApiKey: "IMPORTED",
      steamId: "999",
      theme: "light",
      language: "es",
      proxyUrl: "https://imported.proxy",
      favorites: ["730"],
      collections: {},
      trackedGames: ["440"],
      achievementNotes: {},
    });
    const state = useUserStore.getState();
    expect(state.steamApiKey).toBe("IMPORTED");
    expect(state.steamId).toBe("999");
    expect(state.theme).toBe("light");
    expect(state.favorites).toEqual(["730"]);
  });

  it("clears all data", () => {
    useUserStore.getState().setCredentials("KEY", "123");
    useUserStore.getState().toggleFavorite("440");
    useUserStore.getState().clearAll();
    const state = useUserStore.getState();
    expect(state.steamApiKey).toBe("");
    expect(state.favorites).toEqual([]);
  });
});
