import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tabs } from "../../components/Tabs";

const tabs = [
  { id: "locked", label: "Locked", count: 5 },
  { id: "unlocked", label: "Unlocked", count: 30 },
  { id: "all", label: "All", count: 35 },
];

describe("Tabs", () => {
  it("renders all tabs", () => {
    render(<Tabs tabs={tabs} activeId="locked" onSelect={() => {}} />);
    expect(screen.getByText("Locked (5)")).toBeInTheDocument();
    expect(screen.getByText("Unlocked (30)")).toBeInTheDocument();
    expect(screen.getByText("All (35)")).toBeInTheDocument();
  });

  it("calls onSelect when tab clicked", async () => {
    const onSelect = vi.fn();
    render(<Tabs tabs={tabs} activeId="locked" onSelect={onSelect} />);
    await userEvent.click(screen.getByText("Unlocked (30)"));
    expect(onSelect).toHaveBeenCalledWith("unlocked");
  });

  it("highlights active tab", () => {
    render(<Tabs tabs={tabs} activeId="locked" onSelect={() => {}} />);
    const activeBtn = screen.getByText("Locked (5)");
    expect(activeBtn.className).toContain("text-nothing-text-primary");
  });
});
