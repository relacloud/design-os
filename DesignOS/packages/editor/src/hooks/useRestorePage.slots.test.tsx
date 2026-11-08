// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, waitFor } from "@testing-library/react";
import { ComponentRegistry } from "@designos/core";
import type { PageDocument } from "@designos/core";
import { useRestorePage } from "./useRestorePage";
import { useAutosave } from "./useAutosave";
import { useEditorStore } from "../store/editor-store";
import { savePage } from "../utils/storage";

afterEach(() => {
  cleanup();
  localStorage.clear();
  useEditorStore.getState().reset();
});

function RestoreHarness({ registry }: { registry: ComponentRegistry }) {
  const restore = useRestorePage(registry);
  useAutosave(restore.status === "ready", registry);
  return <output data-testid="restore-status">{restore.status}</output>;
}

describe("useRestorePage slot migration", () => {
  it("migrates an unambiguous legacy child into its declared slot on restore", async () => {
    const registry = new ComponentRegistry();
    registry.register({ type: "Page", displayName: "Page", fields: [], capabilities: { canHaveChildren: true } });
    registry.register({ type: "Text", displayName: "Text", fields: [{ name: "text", label: "Text", type: "text" }] });
    registry.register({ type: "LegacyHost", displayName: "Legacy host", fields: [], slots: [{ name: "content", label: "Content" }] });

    const page: PageDocument = {
      version: "1.0.0",
      meta: { title: "Saved legacy page" },
      root: {
        id: "root", type: "Page", props: {}, children: [
          { id: "host", type: "LegacyHost", props: {}, children: [
            { id: "text", type: "Text", props: { text: "Keep me" }, children: [] },
          ] },
        ],
      },
    };
    localStorage.setItem("designos-page", JSON.stringify(page));

    render(<RestoreHarness registry={registry} />);
    await waitFor(() => expect(useEditorStore.getState().page.version).toBe("1.1.0"));
    const host = useEditorStore.getState().page.root.children[0];
    expect(host.children).toEqual([]);
    expect(host.slots?.content?.[0]).toMatchObject({ id: "text", props: { text: "Keep me" } });
  });

  it("restores serialized 1.1 named regions without changing their identities or order", async () => {
    const registry = new ComponentRegistry();
    registry.register({ type: "Page", displayName: "Page", fields: [], capabilities: { canHaveChildren: true } });
    registry.register({ type: "Text", displayName: "Text", fields: [{ name: "text", label: "Text", type: "text" }] });
    registry.register({
      type: "MultiHost", displayName: "Multi host", fields: [],
      slots: [{ name: "header", label: "Header" }, { name: "body", label: "Body" }, { name: "footer", label: "Footer" }],
    });
    const page: PageDocument = {
      version: "1.1.0",
      meta: { title: "Slot round trip" },
      root: {
        id: "root", type: "Page", props: {}, children: [{
          id: "host", type: "MultiHost", props: {}, children: [],
          slots: {
            header: [{ id: "h2", type: "Text", props: { text: "second" }, children: [] }, { id: "h1", type: "Text", props: { text: "first" }, children: [] }],
            body: [{ id: "body-1", type: "Text", props: { text: "body" }, children: [] }],
            footer: [],
          },
        }],
      },
    };
    savePage(page);

    render(<RestoreHarness registry={registry} />);
    await waitFor(() => expect(useEditorStore.getState().page.root.children[0]?.slots?.body?.[0].id).toBe("body-1"));
    const host = useEditorStore.getState().page.root.children[0];
    expect(host.slots?.header?.map((child) => child.id)).toEqual(["h2", "h1"]);
    expect(host.slots?.footer).toEqual([]);
  });

  it("preserves unsupported future-version data and blocks autosave", async () => {
    const registry = new ComponentRegistry();
    registry.register({ type: "Page", displayName: "Page", fields: [], capabilities: { canHaveChildren: true } });
    const future: PageDocument = {
      version: "9.0.0", meta: { title: "Do not overwrite me" },
      root: { id: "future-root", type: "Page", props: {}, children: [] },
    };
    const raw = JSON.stringify(future);
    localStorage.setItem("designos-page", raw);

    render(<RestoreHarness registry={registry} />);
    await waitFor(() => expect(screenStatus()).toBe("blocked"));
    expect(useEditorStore.getState().page.root.id).not.toBe("future-root");
    expect(localStorage.getItem("designos-page")).toBe(raw);
  });
});

function screenStatus() {
  return document.querySelector('[data-testid="restore-status"]')?.textContent;
}
