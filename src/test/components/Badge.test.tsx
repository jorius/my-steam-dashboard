import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Badge } from "../../components/Badge";

describe("Badge", () => {
  it("renders text", () => {
    render(<Badge>RPG</Badge>);
    expect(screen.getByText("RPG")).toBeInTheDocument();
  });

  it("renders accent variant", () => {
    render(<Badge variant="accent">LOCKED</Badge>);
    expect(screen.getByText("LOCKED").className).toContain("text-nothing-accent");
  });

  it("renders dotted border", () => {
    render(<Badge dotted>FAMILY</Badge>);
    expect(screen.getByText("FAMILY").className).toContain("border-dotted");
  });
});
