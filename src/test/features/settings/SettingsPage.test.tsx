import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SettingsPage } from "../../../features/settings/SettingsPage";
import { useUserStore } from "../../../stores/user-store";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const map: Record<string, string> = {
        "settings.title": "Settings",
        "settings.apiKey": "Steam API Key",
        "settings.steamId": "Steam ID",
        "settings.proxyUrl": "CORS Proxy URL",
        "settings.show": "Show",
        "settings.hide": "Hide",
        "settings.data": "Data Management",
        "settings.exportData": "Export Data",
        "settings.importData": "Import Data",
        "settings.clearAll": "Clear All",
        "settings.clearConfirm": "Are you sure? This will delete all your data.",
      };
      return map[key] ?? key;
    },
  }),
}));

describe("SettingsPage", () => {
  beforeEach(() => {
    useUserStore.setState({ ...useUserStore.getInitialState(), steamApiKey: "TEST_KEY", steamId: "76561198012345678" });
  });

  it("renders settings form", () => {
    render(<SettingsPage />);
    expect(screen.getByText("Settings")).toBeInTheDocument();
    expect(screen.getByText("Steam API Key")).toBeInTheDocument();
    expect(screen.getByText("Steam ID")).toBeInTheDocument();
  });

  it("toggles API key visibility", async () => {
    render(<SettingsPage />);
    const toggleBtn = screen.getByText("Show");
    const input = screen.getByDisplayValue("TEST_KEY");
    expect(input).toHaveAttribute("type", "password");
    await userEvent.click(toggleBtn);
    expect(input).toHaveAttribute("type", "text");
    expect(screen.getByText("Hide")).toBeInTheDocument();
  });

  it("renders export/import/clear buttons", () => {
    render(<SettingsPage />);
    expect(screen.getByText("Export Data")).toBeInTheDocument();
    expect(screen.getByText("Import Data")).toBeInTheDocument();
    expect(screen.getByText("Clear All")).toBeInTheDocument();
  });
});
