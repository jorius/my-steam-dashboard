import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { FamilyGameRow } from "../../../features/family/FamilyGameRow";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) => {
      if (key === "family.ownedBy") return "Owned by:";
      if (key === "family.played") return `${opts?.hours}h played`;
      if (key === "family.notPlayed") return "Not played";
      return key;
    },
  }),
}));

describe("FamilyGameRow", () => {
  it("renders game name, owner, and playtime", () => {
    render(
      <MemoryRouter>
        <FamilyGameRow appId={570} name="Dota 2" ownerName="Player_2" playtimeMinutes={1800} imgIconUrl="abc" achievementProgress={{ unlocked: 10, total: 30 }} />
      </MemoryRouter>,
    );
    expect(screen.getByText("Dota 2")).toBeInTheDocument();
    expect(screen.getByText("Player_2")).toBeInTheDocument();
    expect(screen.getByText("30h played")).toBeInTheDocument();
    expect(screen.getByText("10/30")).toBeInTheDocument();
  });

  it("shows not played for zero playtime", () => {
    render(
      <MemoryRouter>
        <FamilyGameRow appId={570} name="Dota 2" ownerName="Player_2" playtimeMinutes={0} imgIconUrl="" />
      </MemoryRouter>,
    );
    expect(screen.getByText("Not played")).toBeInTheDocument();
  });
});
