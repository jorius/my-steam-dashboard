import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatsBar } from "../../../features/library/StatsBar";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const map: Record<string, string> = {
        "library.stats.totalGames": "Total Games",
        "library.stats.totalPlaytime": "Total Playtime",
        "library.stats.perfectGames": "Perfect Games",
        "library.stats.avgCompletion": "Avg. Completion",
      };
      return map[key] ?? key;
    },
  }),
}));

describe("StatsBar", () => {
  it("renders stats with formatted values", () => {
    render(<StatsBar totalGames={142} totalPlaytimeHours={1247} perfectGames={12} avgCompletion={68} />);
    expect(screen.getByText("Total Games")).toBeInTheDocument();
    expect(screen.getByText("142")).toBeInTheDocument();
    expect(screen.getByText("1,247h")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("68%")).toBeInTheDocument();
  });
});
