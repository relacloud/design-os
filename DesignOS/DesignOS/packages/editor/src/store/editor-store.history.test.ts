import { afterEach, describe, expect, it } from "vitest";
import { createPage, createNodeFromManifest } from "@designos/core";
import { useEditorStore } from "./editor-store";

const page = createPage("History test");

function reset() {
  useEditorStore.getState().reset();
  useEditorStore.getState().setPage(page, { recordHistory: false });
}

afterEach(reset);

describe("editor history", () => {
  it("records labeled timestamped snapshots without changing the page model", () => {
    reset();
    const node = createNodeFromManifest({
      type: "Text",
      displayName: "Text",
      category: "basic",
      fields: [],
    });
    useEditorStore.getState().addNode("root", node);

    const entry = useEditorStore.getState().past.at(-1);
    expect(entry?.label).toBe("Added component");
    expect(entry?.timestamp).toEqual(expect.any(Number));
    expect(entry?.page).toEqual(page);
    expect(entry?.page).not.toHaveProperty("label");
  });

  it("jumps to a selected history entry and keeps the current state redoable", () => {
    reset();
    const node = createNodeFromManifest({
      type: "Text",
      displayName: "Text",
      category: "basic",
      fields: [],
    });
    useEditorStore.getState().addNode("root", node);
    const entryId = useEditorStore.getState().past[0].id;
    useEditorStore.getState().jumpToHistory(entryId);

    expect(useEditorStore.getState().page).toEqual(page);
    expect(useEditorStore.getState().canRedo).toBe(true);
    expect(useEditorStore.getState().canUndo).toBe(false);
  });

  it("keeps the Design overlay outside page history", () => {
    reset();
    const pageBefore = useEditorStore.getState().page;
    useEditorStore.getState().toggleDesign();

    expect(useEditorStore.getState().designOpen).toBe(true);
    expect(useEditorStore.getState().page).toBe(pageBefore);
    expect(useEditorStore.getState().past).toHaveLength(0);
    expect(useEditorStore.getState().canUndo).toBe(false);
  });
});
