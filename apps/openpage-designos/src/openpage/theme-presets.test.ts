import { describe, expect, it } from "vitest";
import { defaultTheme, googleFontOptions, resolveTheme, themePresets } from "./theme-presets";

describe("OpenPage theme presets", () => {
  it("provides all ten upstream presets with a complete theme configuration", () => {
    expect(themePresets.map((preset) => preset.name)).toEqual([
      "Dark Minimal", "Ivory", "Clean", "Sand", "Amber", "Ocean", "Rosé", "Purple Haze", "Slate", "Forest",
    ]);
    for (const { theme } of themePresets) {
      expect(Object.keys(theme).sort()).toEqual(Object.keys(defaultTheme).sort());
    }
  });

  it("resolves partial themes against defaults and offers the upstream font set", () => {
    expect(resolveTheme({ accent: "#123456" })).toEqual({ ...defaultTheme, accent: "#123456" });
    expect(googleFontOptions).toHaveLength(15);
    expect(googleFontOptions).toContain("Source Code Pro");
  });
});
