import { describe, expect, it } from "vitest";
import type { DesignDocument, PageDocument, PageNode } from "@designos/core";
import { createDesignRuntime, createRenderer, renderPageDocument, resolveNodeComposition } from "./index";

const child = (id: string, type: string): PageNode => ({ id, type, props: {}, children: [] });
const page = (root: PageNode): PageDocument => ({ version: "1.1.0", meta: {}, root });
const design: DesignDocument = { schemaVersion: "1", siteId: "site-1", tokens: { colors: { accent: "#abcdef" } } };

describe("renderer-core", () => {
  it("resolves grouped design tokens with target-neutral fallbacks", () => {
    const runtime = createDesignRuntime({
      schemaVersion: "1",
      siteId: "site-1",
      tokens: { colors: { accent: "#abcdef" }, radii: { radius: 8 } },
    });
    expect(runtime.document.siteId).toBe("site-1");
    expect(runtime.get("colors", "accent")).toBe("#abcdef");
    expect(runtime.string("colors", "accent", "#000000")).toBe("#abcdef");
    expect(runtime.number("radii", "radius", 4)).toBe(8);
    expect(runtime.string("fonts", "missing", "System")).toBe("System");
    expect(runtime.number("radii", "missing", 4)).toBe(4);
    expect(runtime.cssVariables()).toMatchObject({
      "--color-green": "#abcdef",
      "--color-accent-rgb": "171, 205, 239",
      "--radius-md": "8px",
    });
  });

  it("preserves named slots and default children in the render projection", () => {
    const root: PageNode = {
      id: "root",
      type: "Layout",
      props: { title: "Page" },
      children: [child("main-child", "Text")],
      slots: { header: [child("header-child", "Logo")] },
    };
    const tree = renderPageDocument(page(root), design, {
      renderNode: ({ node, design: receivedDesign, children, slots }) => ({ id: node.id, design: receivedDesign, children, slots }),
    });

    expect(tree).toEqual({
      id: "root",
      design,
      children: [{ id: "main-child", design, children: [], slots: {} }],
      slots: { header: [{ id: "header-child", design, children: [], slots: {} }] },
    });
  });

  it("projects legacy children into a sole declared slot without mutating authored data", () => {
    const legacyChild = child("legacy", "Text");
    const root: PageNode = { id: "root", type: "Card", props: {}, children: [legacyChild] };
    const registry = {
      register() {}, unregister() {}, has: () => true, getAll: () => [],
      get: () => ({ type: "Card", displayName: "Card", fields: [], slots: [{ name: "body", label: "Body" }] }),
    };
    const composition = resolveNodeComposition(root, registry);
    expect(composition.children).toEqual([]);
    expect(composition.slots.body).toEqual([legacyChild]);
    expect(root.children).toEqual([legacyChild]);
    expect(root.slots).toBeUndefined();
  });

  it("passes stable parent and slot location to target adapters", () => {
    const seen: Array<{ id: string; parentId?: string; slotName?: string }> = [];
    const data = page({ id: "root", type: "Layout", props: {}, children: [], slots: { footer: [child("foot", "Footer")] } });
    const render = createRenderer({
      renderNode: (view) => {
        seen.push({ id: view.node.id, parentId: view.parentId, slotName: view.slotName });
        return view.node.type;
      },
    });

    expect(render(data, design)).toBe("Layout");
    expect(seen).toEqual([
      { id: "foot", parentId: "root", slotName: "footer" },
      { id: "root", parentId: undefined, slotName: undefined },
    ]);
  });
});
