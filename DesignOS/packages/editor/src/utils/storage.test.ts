// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadPage, savePage } from "./storage";

afterEach(() => localStorage.clear());

describe("page storage recovery", () => {
  it("keeps malformed JSON in storage and reports the failure", () => {
    const raw = "{not-json";
    localStorage.setItem("designos-page", raw);
    expect(() => loadPage()).toThrow(/invalid JSON/);
    expect(localStorage.getItem("designos-page")).toBe(raw);
  });

  it("refuses an invalid page write without replacing the previous saved document", () => {
    const raw = JSON.stringify({ version: "1.1.0", meta: { title: "Keep" }, root: { id: "root", type: "Page", props: {}, children: [] } });
    localStorage.setItem("designos-page", raw);
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(savePage({ version: "1.1.0", meta: { title: "Broken" }, root: null } as never)).toBe(false);
    expect(localStorage.getItem("designos-page")).toBe(raw);
    error.mockRestore();
  });
});
