import { describe, it, expect, vi, beforeEach } from "vitest";
import { exportToFile, importFromFile } from "../../hooks/use-data-export";
import { useUserStore } from "../../stores/user-store";

describe("data export/import", () => {
  beforeEach(() => {
    useUserStore.setState(useUserStore.getInitialState());
  });

  it("exportToFile creates a downloadable JSON blob", () => {
    useUserStore.getState().setCredentials("KEY", "123");
    useUserStore.getState().toggleFavorite("440");

    const createObjectURL = vi.fn(() => "blob:url");
    const revokeObjectURL = vi.fn();
    (globalThis as unknown as { URL: { createObjectURL: typeof createObjectURL; revokeObjectURL: typeof revokeObjectURL } }).URL.createObjectURL = createObjectURL;
    (globalThis as unknown as { URL: { createObjectURL: typeof createObjectURL; revokeObjectURL: typeof revokeObjectURL } }).URL.revokeObjectURL = revokeObjectURL;

    const clickSpy = vi.fn();
    vi.spyOn(document, "createElement").mockReturnValueOnce({
      click: clickSpy,
      set href(_: string) {},
      set download(_: string) {},
    } as unknown as HTMLAnchorElement);

    exportToFile();

    expect(createObjectURL).toHaveBeenCalledOnce();
    expect(clickSpy).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:url");
  });

  it("importFromFile reads and applies JSON data", async () => {
    const data = JSON.stringify({
      steamApiKey: "IMPORTED",
      steamId: "999",
      theme: "light",
      language: "es",
      proxyUrl: "https://proxy",
      favorites: ["730"],
      collections: {},
      trackedGames: [],
      achievementNotes: {},
    });

    const file = new File([data], "backup.json", { type: "application/json" });
    await importFromFile(file);

    expect(useUserStore.getState().steamApiKey).toBe("IMPORTED");
    expect(useUserStore.getState().favorites).toEqual(["730"]);
  });

  it("importFromFile rejects invalid JSON", async () => {
    const file = new File(["not json"], "bad.json", { type: "application/json" });
    await expect(importFromFile(file)).rejects.toThrow();
  });
});
