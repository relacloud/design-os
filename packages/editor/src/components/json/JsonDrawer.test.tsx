// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ComponentRegistry, createPage } from "@designos/core";
import type { PageDocument } from "@designos/core";
import { JsonDrawer } from "./JsonDrawer";
import { useEditorStore } from "../../store/editor-store";
import { downloadSavedPage } from "../../utils/storage";
import { useRestorePage } from "../../hooks/useRestorePage";

afterEach(() => {
  cleanup();
  localStorage.clear();
  useEditorStore.getState().reset();
  vi.restoreAllMocks();
});

function makeRegistry() {
  const registry = new ComponentRegistry();
  registry.register({ type: "Page", displayName: "Page", fields: [], capabilities: { canHaveChildren: true } });
  registry.register({ type: "Text", displayName: "Text", fields: [{ name: "text", label: "Text", type: "text" }] });
  registry.register({ type: "Host", displayName: "Host", fields: [], slots: [{ name: "content", label: "Content" }] });
  return registry;
}

const importedLegacy: PageDocument = {
  version: "1.0.0", meta: { title: "Imported" },
  root: { id: "root", type: "Page", props: {}, children: [{ id: "host", type: "Host", props: {}, children: [{ id: "text", type: "Text", props: { text: "Imported text" }, children: [] }] }] },
};

describe("JSON import and recovery workflow", () => {
  it("opens as an accessible dialog and dismisses from the close button", () => {
    render(<JsonDrawer registry={makeRegistry()} />);
    expect(screen.getByRole("dialog", { name: "Page JSON" }).getAttribute("aria-modal")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Close Page JSON" }));
    expect(useEditorStore.getState().jsonDrawerOpen).toBe(true);
  });

  it("dismisses from the backdrop or Escape without applying page changes", () => {
    const page = createPage("Keep current");
    useEditorStore.getState().setPage(page, { recordHistory: false });
    const { container } = render(<JsonDrawer registry={makeRegistry()} />);
    fireEvent.mouseDown(container.querySelector(".dos-json-overlay")!);
    expect(useEditorStore.getState().jsonDrawerOpen).toBe(true);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(useEditorStore.getState().jsonDrawerOpen).toBe(false);
    expect(useEditorStore.getState().page.meta.title).toBe("Keep current");
  });

  it("imports a legacy JSON file through migration and registry validation", async () => {
    const registry = makeRegistry();
    render(<JsonDrawer registry={registry} />);
    const file = new File([JSON.stringify(importedLegacy)], "legacy.json", { type: "application/json" });
    fireEvent.change(screen.getByLabelText("Import page JSON file"), { target: { files: [file] } });
    await waitFor(() => expect(useEditorStore.getState().page.version).toBe("1.1.0"));
    expect(useEditorStore.getState().page.root.children[0].slots?.content?.[0].id).toBe("text");
  });

  it("rejects an unknown component without replacing the current editor page", async () => {
    const registry = makeRegistry();
    useEditorStore.getState().setPage(createPage("Keep current"));
    render(<JsonDrawer registry={registry} />);
    const invalid = { ...importedLegacy, version: "1.1.0", root: { ...importedLegacy.root, children: [{ id: "bad", type: "Missing", props: {}, children: [] }] } };
    const file = new File([JSON.stringify(invalid)], "bad.json", { type: "application/json" });
    fireEvent.change(screen.getByLabelText("Import page JSON file"), { target: { files: [file] } });
    expect((await screen.findByRole("alert")).textContent).toContain("not registered");
    expect(useEditorStore.getState().page.meta.title).toBe("Keep current");
  });

  it("exports the current page JSON as a titled file", async () => {
    const registry = makeRegistry();
    const page = createPage("My Landing Page");
    useEditorStore.getState().setPage(page, { recordHistory: false });
    let exportedBlob: Blob | undefined;
    const createUrl = vi.fn((blob: Blob) => { exportedBlob = blob; return "blob:page"; });
    const revokeUrl = vi.fn();
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: createUrl });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revokeUrl });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);

    render(<JsonDrawer registry={registry} />);
    fireEvent.click(screen.getByRole("button", { name: "Export JSON" }));

    expect(createUrl).toHaveBeenCalledOnce();
    expect(exportedBlob?.type).toBe("application/json");
    expect(await exportedBlob!.text()).toBe(JSON.stringify(page, null, 2));
    expect(click).toHaveBeenCalledOnce();
    expect(revokeUrl).toHaveBeenCalledWith("blob:page");
  });

  it("copies the current page JSON to the clipboard", async () => {
    const registry = makeRegistry();
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const page = createPage("Copy me");
    useEditorStore.getState().setPage(page, { recordHistory: false });

    render(<JsonDrawer registry={registry} />);
    fireEvent.click(screen.getByRole("button", { name: "Copy JSON" }));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith(JSON.stringify(page, null, 2)));
    expect(screen.getByRole("button", { name: "Copied" })).toBeTruthy();
  });

  it("can explicitly clear the saved source only through the recovery reset action", async () => {
    const registry = makeRegistry();
    localStorage.setItem("designos-page", JSON.stringify({ ...createPage("Saved"), version: "9.0.0" }));
    function Harness() {
      const restore = useRestorePage(registry);
      return <><output>{restore.status}</output><button onClick={restore.startFreshAfterDiscardingSavedData}>Discard and start fresh</button></>;
    }
    render(<Harness />);
    await screen.findByText("blocked");
    expect(localStorage.getItem("designos-page")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Discard and start fresh" }));
    await screen.findByText("ready");
    expect(localStorage.getItem("designos-page")).toBeNull();
  });

  it("downloads blocked raw saved JSON unchanged", async () => {
    const raw = "{ future, malformed";
    localStorage.setItem("designos-page", raw);
    let exportedBlob: Blob | undefined;
    const createUrl = vi.fn((blob: Blob) => { exportedBlob = blob; return "blob:recovery"; });
    const revokeUrl = vi.fn();
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: createUrl });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revokeUrl });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
    expect(downloadSavedPage()).toBe(true);
    expect(exportedBlob?.type).toBe("application/json");
    expect(await exportedBlob!.text()).toBe(raw);
    expect(click).toHaveBeenCalledOnce();
    expect(localStorage.getItem("designos-page")).toBe(raw);
  });
});
