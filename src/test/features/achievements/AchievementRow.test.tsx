import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AchievementRow } from "../../../features/achievements/AchievementRow";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) => {
      if (key === "achievements.status.locked") return "LOCKED";
      if (key === "achievements.status.unlocked") return "UNLOCKED";
      if (key === "achievements.globalUnlock") return `${opts?.percent}% of players unlocked`;
      return key;
    },
  }),
}));

describe("AchievementRow", () => {
  it("renders achievement name and description", () => {
    render(<AchievementRow name="Test Achievement" description="Do something cool" icon="icon.jpg" iconGray="icon_gray.jpg" achieved={false} globalPercent={42.5} onToggleExpand={() => {}} expanded={false} />);
    expect(screen.getByText("Test Achievement")).toBeInTheDocument();
    expect(screen.getByText("Do something cool")).toBeInTheDocument();
    expect(screen.getByText("LOCKED")).toBeInTheDocument();
    expect(screen.getByText("42.5% of players unlocked")).toBeInTheDocument();
  });

  it("shows unlocked badge when achieved", () => {
    render(<AchievementRow name="Done" description="Already done" icon="icon.jpg" iconGray="icon_gray.jpg" achieved={true} globalPercent={90} onToggleExpand={() => {}} expanded={false} />);
    expect(screen.getByText("UNLOCKED")).toBeInTheDocument();
  });

  it("calls onToggleExpand when clicked", async () => {
    const onToggle = vi.fn();
    render(<AchievementRow name="Test" description="Desc" icon="" iconGray="" achieved={false} globalPercent={10} onToggleExpand={onToggle} expanded={false} />);
    await userEvent.click(screen.getByText("Test"));
    expect(onToggle).toHaveBeenCalledOnce();
  });
});
