import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApiKeySetup } from "../../../features/auth/ApiKeySetup";
import { useUserStore } from "../../../stores/user-store";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const map: Record<string, string> = {
        "auth.title": "Welcome to STEAM.DASH",
        "auth.apiKeyLabel": "Steam API Key",
        "auth.apiKeyPlaceholder": "Enter your Steam API key",
        "auth.steamIdLabel": "Steam ID",
        "auth.steamIdPlaceholder": "Enter your Steam ID (76561198...)",
        "auth.connect": "Connect",
        "auth.validating": "Validating...",
        "auth.invalidKey": "Invalid API key. Please check and try again.",
        "auth.getKeyHint": "Get your API key from Steam",
      };
      return map[key] ?? key;
    },
  }),
}));

const mockValidateKey = vi.fn();
vi.mock("../../../api/steam-client", () => ({
  SteamClient: vi.fn().mockImplementation(function () {
    return { validateKey: mockValidateKey };
  }),
}));

describe("ApiKeySetup", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useUserStore.setState(useUserStore.getInitialState());
  });

  it("renders setup form", () => {
    render(<ApiKeySetup />);
    expect(screen.getByText("Welcome to STEAM.DASH")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your Steam API key")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your Steam ID (76561198...)")).toBeInTheDocument();
  });

  it("validates and saves credentials on submit", async () => {
    mockValidateKey.mockResolvedValueOnce({ valid: true, playerName: "TestUser" });
    render(<ApiKeySetup />);
    await userEvent.type(screen.getByPlaceholderText("Enter your Steam API key"), "VALID_KEY");
    await userEvent.type(screen.getByPlaceholderText("Enter your Steam ID (76561198...)"), "76561198012345678");
    await userEvent.click(screen.getByText("Connect"));
    await waitFor(() => {
      expect(useUserStore.getState().steamApiKey).toBe("VALID_KEY");
      expect(useUserStore.getState().steamId).toBe("76561198012345678");
    });
  });

  it("shows error on invalid key", async () => {
    mockValidateKey.mockResolvedValueOnce({ valid: false, playerName: null });
    render(<ApiKeySetup />);
    await userEvent.type(screen.getByPlaceholderText("Enter your Steam API key"), "BAD_KEY");
    await userEvent.type(screen.getByPlaceholderText("Enter your Steam ID (76561198...)"), "76561198012345678");
    await userEvent.click(screen.getByText("Connect"));
    await waitFor(() => {
      expect(screen.getByText("Invalid API key. Please check and try again.")).toBeInTheDocument();
    });
  });
});
