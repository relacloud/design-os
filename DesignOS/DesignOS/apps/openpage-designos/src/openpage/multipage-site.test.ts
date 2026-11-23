import { describe, expect, it } from "vitest";
import { validatePage } from "@designos/core";
import site from "./multipage-site.json";

describe("OpenPage multipage starter site", () => {
  it("contains three valid, uniquely routed page documents and a shared theme", () => {
    expect(site.name).toBe("Northstar Studio");
    expect(site.pages.map((page) => page.name)).toEqual(["Home", "Features", "Pricing"]);
    expect(new Set(site.pages.map((page) => page.path)).size).toBe(3);
    expect(site.theme.accent).toBe("#22c55e");

    for (const page of site.pages) {
      const result = validatePage(page.document);
      expect(result.valid, `${page.name} should be a valid PageDocument`).toBe(true);
      expect(page.document.root.type).toBe("Page");
      expect(page.document.root.children.length).toBeGreaterThanOrEqual(5);
    }
  });
});
