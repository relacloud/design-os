// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { OpenPageThemeDesignPanel } from "./ThemeDesignPanel";

describe("OpenPageThemeDesignPanel", () => {
  it("changes the site-level theme when a preset is chosen", () => {
    const onChange = vi.fn();
    render(<OpenPageThemeDesignPanel value={{ accent: "#22c55e" }} onChange={onChange} />);
    expect(screen.getAllByRole("button", { name: /^Apply .* preset$/ })).toHaveLength(10);
    fireEvent.click(screen.getByRole("button", { name: "Apply Ocean preset" }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ bg0: "#0a1628", accent: "#3b82f6", fontSans: "Inter", fontDisplay: "Sora" }));
  });
});
