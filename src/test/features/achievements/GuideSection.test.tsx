import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { GuideSection } from "../../../features/achievements/GuideSection";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const map: Record<string, string> = {
        "achievements.guide.communityGuide": "COMMUNITY GUIDE",
        "achievements.guide.myNotes": "MY NOTES",
        "achievements.guide.noGuide": "No community guide available.",
        "achievements.guide.addNote": "Add a note...",
        "achievements.guide.saveNote": "Save",
      };
      return map[key] ?? key;
    },
  }),
}));

describe("GuideSection", () => {
  it("shows no guide message when no guide provided", () => {
    render(<GuideSection communityGuide={null} userNote="" onSaveNote={() => {}} />);
    expect(screen.getByText("COMMUNITY GUIDE")).toBeInTheDocument();
    expect(screen.getByText("No community guide available.")).toBeInTheDocument();
  });

  it("renders community guide text", () => {
    render(<GuideSection communityGuide="Do X then Y" userNote="" onSaveNote={() => {}} />);
    expect(screen.getByText("Do X then Y")).toBeInTheDocument();
  });

  it("renders user note and allows editing", async () => {
    const onSave = vi.fn();
    render(<GuideSection communityGuide={null} userNote="My existing note" onSaveNote={onSave} />);
    expect(screen.getByDisplayValue("My existing note")).toBeInTheDocument();
    await userEvent.clear(screen.getByDisplayValue("My existing note"));
    await userEvent.type(screen.getByPlaceholderText("Add a note..."), "Updated note");
    await userEvent.click(screen.getByText("Save"));
    expect(onSave).toHaveBeenCalledWith("Updated note");
  });
});
