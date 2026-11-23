// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ComponentRegistry, createNodeFromManifest, createPage } from "@designos/core";
import type { ComponentManifest } from "@designos/core";
import { useEditorStore } from "../../store/editor-store";
import { PropertyPanel } from "./PropertyPanel";

afterEach(() => {
  cleanup();
  useEditorStore.getState().reset();
});

function setup() {
  const registry = new ComponentRegistry();
  const hostManifest: ComponentManifest = {
    type: "Host",
    displayName: "Host component",
    fields: [],
    slots: [{ name: "header", label: "Header", maxChildren: 2, allowedComponents: ["Text"] }],
  };
  registry.register({ type: "Text", displayName: "Text", fields: [] });
  registry.register({ type: "Image", displayName: "Image", fields: [] });
  registry.register(hostManifest);
  const host = createNodeFromManifest(hostManifest);
  const page = createPage();
  page.root.children = [host];
  useEditorStore.setState({ page, selectedNodeId: host.id });
  return { registry, hostId: host.id };
}

describe("PropertyPanel named slots", () => {
  it("adds only allowed component types, reorders children, removes them, and respects maximum count", () => {
    const { registry, hostId } = setup();
    render(<PropertyPanel registry={registry} />);

    const componentSelect = screen.getByRole("combobox", { name: "Component for Header" }) as HTMLSelectElement;
    expect([...componentSelect.options].map((option) => option.value)).toEqual(["Text"]);
    const add = screen.getByRole("button", { name: "Add to Header" });

    fireEvent.click(add);
    fireEvent.click(add);
    const first = useEditorStore.getState().page.root.children[0].slots?.header ?? [];
    expect(first.map((child) => child.type)).toEqual(["Text", "Text"]);
    expect(add.hasAttribute("disabled")).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Move Header item 2 up" }));
    const reordered = useEditorStore.getState().page.root.children[0].slots?.header ?? [];
    expect(reordered.map((child) => child.id)).toEqual([first[1].id, first[0].id]);

    fireEvent.click(screen.getByRole("button", { name: "Remove Header item 1" }));
    expect(useEditorStore.getState().page.root.children[0].slots?.header).toHaveLength(1);
    expect(useEditorStore.getState().page.root.children[0].id).toBe(hostId);
  });
});
