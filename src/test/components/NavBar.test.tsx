import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { NavBar } from "../../components/NavBar";
import { useUserStore } from "../../stores/user-store";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const map: Record<string, string> = {
        "nav.library": "Library",
        "nav.family": "Family",
        "nav.favorites": "Favorites",
        "nav.achievements": "Achievements",
      };
      return map[key] ?? key;
    },
    i18n: { language: "en", changeLanguage: vi.fn() },
  }),
}));

describe("NavBar", () => {
  beforeEach(() => {
    useUserStore.setState(useUserStore.getInitialState());
  });

  it("renders logo and nav links", () => {
    render(
      <MemoryRouter>
        <NavBar />
      </MemoryRouter>,
    );
    expect(screen.getByText("STEAM.DASH")).toBeInTheDocument();
    expect(screen.getByText("Library")).toBeInTheDocument();
    expect(screen.getByText("Family")).toBeInTheDocument();
    expect(screen.getByText("Favorites")).toBeInTheDocument();
  });

  it("toggles theme on click", async () => {
    render(
      <MemoryRouter>
        <NavBar />
      </MemoryRouter>,
    );
    const themeBtn = screen.getByLabelText("Toggle theme");
    expect(useUserStore.getState().theme).toBe("dark");
    await userEvent.click(themeBtn);
    expect(useUserStore.getState().theme).toBe("light");
  });
});
