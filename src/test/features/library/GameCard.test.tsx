import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { GameCard } from "../../../features/library/GameCard";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) => {
      if (key === "library.card.hoursPlayed") return `${opts?.hours}h`;
      if (key === "library.card.owned") return "OWNED";
      if (key === "library.card.family") return "FAMILY";
      if (key === "library.card.neverPlayed") return "Never played";
      return key;
    },
  }),
}));

vi.mock("../../../stores/user-store", () => ({
  useUserStore: (selector: (s: Record<string, unknown>) => unknown) =>
    selector({ favorites: ["440"] }),
}));

describe("GameCard", () => {
  it("renders game name and playtime", () => {
    render(
      <MemoryRouter>
        <GameCard appId={730} name="CS2" playtimeMinutes={6000} imgIconUrl="abc" achievementProgress={{ unlocked: 20, total: 50 }} ownership="owned" />
      </MemoryRouter>,
    );
    expect(screen.getByText("CS2")).toBeInTheDocument();
    expect(screen.getByText("100h")).toBeInTheDocument();
    expect(screen.getByText("OWNED")).toBeInTheDocument();
  });

  it("renders family badge for family games", () => {
    render(
      <MemoryRouter>
        <GameCard appId={730} name="CS2" playtimeMinutes={0} imgIconUrl="abc" ownership="family" />
      </MemoryRouter>,
    );
    expect(screen.getByText("FAMILY")).toBeInTheDocument();
  });

  it("shows favorite star for favorited games", () => {
    render(
      <MemoryRouter>
        <GameCard appId={440} name="TF2" playtimeMinutes={3000} imgIconUrl="abc" ownership="owned" />
      </MemoryRouter>,
    );
    expect(screen.getByText("★")).toBeInTheDocument();
  });
});
