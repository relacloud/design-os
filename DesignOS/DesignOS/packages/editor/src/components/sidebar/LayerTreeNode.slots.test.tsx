// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { ComponentRegistry } from "@designos/core";
import type { PageNode } from "@designos/core";
import { useEditorStore } from "../../store/editor-store";
import { EditorDndProvider } from "../dnd/DndProvider";
import { LayerTreeNode } from "./LayerTreeNode";
import { SortableLayerNode } from "./SortableLayerNode";

afterEach(() => {
  cleanup();
  useEditorStore.getState().reset();
});

const registry = new ComponentRegistry();
registry.register({
  type: "Host", displayName: "Host", fields: [],
  slots: [{ name: "header", label: "Header" }, { name: "body", label: "Body" }],
});

const host: PageNode = { id: "host", type: "Host", props: {}, children: [], slots: { header: [], body: [] } };

describe("layer slot drop targets", () => {
  it("renders every declared empty slot for nested and root sortable layers", () => {
    useEditorStore.setState((state) => ({ page: { ...state.page, root: { ...state.page.root, children: [host] } } }));
    render(
      <EditorDndProvider onDragEnd={() => undefined}>
        <LayerTreeNode node={host} registry={registry} />
        <SortableLayerNode node={host} registry={registry} parentId="root" index={0} />
      </EditorDndProvider>,
    );
    expect(screen.getAllByLabelText("Drop into Header")).toHaveLength(2);
    expect(screen.getAllByLabelText("Drop into Body")).toHaveLength(2);
  });
});
