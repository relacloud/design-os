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

  it("refuses to persist historical or future versions until migration succeeds", () => {
    const current = JSON.stringify({ version: "1.1.0", meta: { title: "Current" }, root: { id: "root", type: "Page", props: {}, children: [] } });
    localStorage.setItem("designos-page", current);
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(savePage({ version: "9.0.0", meta: { title: "Future" }, root: { id: "root", type: "Page", props: {}, children: [] } })).toBe(false);
    expect(localStorage.getItem("designos-page")).toBe(current);
    error.mockRestore();
  });

  it("reports quota/write failures and leaves the previous document untouched", () => {
    const current = JSON.stringify({ version: "1.1.0", meta: { title: "Existing" }, root: { id: "root", type: "Page", props: {}, children: [] } });
    localStorage.setItem("designos-page", current);
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const write = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("quota exceeded", "QuotaExceededError"); });
    const next = { version: "1.1.0", meta: { title: "Replacement" }, root: { id: "root", type: "Page", props: {}, children: [] } };
    expect(savePage(next)).toBe(false);
    expect(localStorage.getItem("designos-page")).toBe(current);
    write.mockRestore();
    error.mockRestore();
  });

  it("surfaces storage-read denial without deleting stored data", () => {
    const read = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new DOMException("denied", "SecurityError"); });
    expect(() => loadPage()).toThrow(/Unable to read saved page storage/);
    read.mockRestore();
  });

  it("isolates drafts by a host-provided key", () => {
    const draftKey = "openpage:draft:project-a:page-home";
    const page = { version: "1.1.0", meta: { title: "Project A" }, root: { id: "root", type: "Page", props: {}, children: [] } };
    expect(savePage(page)).toBe(true);
    expect(savePage({ ...page, meta: { title: "Project B" } }, undefined, "openpage:draft:project-b:page-home")).toBe(true);
    expect(loadPage(draftKey)).toBeNull();
    expect(loadPage("openpage:draft:project-b:page-home")?.meta.title).toBe("Project B");
    expect(loadPage()?.meta.title).toBe("Project A");
  });
});
