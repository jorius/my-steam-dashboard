import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { ProgressBar } from "../../components/ProgressBar";

describe("ProgressBar", () => {
  it("renders with correct width", () => {
    const { container } = render(<ProgressBar value={75} />);
    const fill = container.querySelector("[style]");
    expect(fill).toHaveStyle({ width: "75%" });
  });

  it("clamps value to 0-100", () => {
    const { container } = render(<ProgressBar value={150} />);
    const fill = container.querySelector("[style]");
    expect(fill).toHaveStyle({ width: "100%" });
  });

  it("renders accent variant", () => {
    const { container } = render(<ProgressBar value={50} variant="accent" />);
    const fill = container.querySelector("[style]");
    expect(fill?.className).toContain("bg-nothing-accent");
  });
});
