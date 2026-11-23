import { describe, expect, it } from "vitest";
import { createSvelteRenderer, rendererTarget } from "./index";

interface PageNode { id: string; type: string; props: Record<string, unknown>; children: PageNode[]; slots?: Record<string, PageNode[]> }
interface PageDocument { version: string; meta: Record<string, unknown>; root: PageNode }
const node = (id: string, type: string, children: PageNode[] = [], slots?: PageNode["slots"], props: Record<string, unknown> = {}): PageNode =>
  ({ id, type, props, children, ...(slots ? { slots } : {}) });
const page = (root: PageNode): PageDocument => ({ version: "1.1.0", meta: {}, root });
const registry = {
  register() {}, unregister() {}, has: () => true, getAll: () => [],
  get: (type: string) => type === "Card" ? ({ type, displayName: type, fields: [], slots: [{ name: "body", label: "Body" }] }) : undefined,
};

describe("renderer-svelte", () => {
  it("declares the Svelte runtime target", () => {
    expect(rendererTarget).toEqual({ id: "svelte", kind: "runtime" });
  });

  it("maps nested nodes and provides default children, named slots, props and location", () => {
    const made: Array<{ type: unknown; input: any }> = [];
    const runtime = { createComponent: (input: any) => {
      const result = { kind: input.component, id: input.node.id };
      made.push({ type: result.kind, input });
      return result;
    } };
    const layout = { name: "Layout" };
    const text = { name: "Text" };
    const logo = { name: "Logo" };
    const render = createSvelteRenderer(runtime, { components: { Layout: layout, Text: text, Logo: logo } });
    const output = render(page(node("root", "Layout", [node("main", "Text")], { header: [node("logo", "Logo")] }, { title: "Hello" })));

    expect(output).toEqual({ kind: layout, id: "root" });
    expect(made.find((item) => item.type === layout)?.input).toMatchObject({
      props: { title: "Hello" },
      children: [{ kind: text, id: "main" }],
      slots: { header: [{ kind: logo, id: "logo" }] },
      node: { id: "root" },
    });
    expect(made.find((item) => item.type === logo)?.input).toMatchObject({ parentId: "root", slotName: "header" });
  });

  it("uses renderer-core legacy single-slot projection", () => {
    let seen: any;
    const render = createSvelteRenderer({ createComponent: (input) => { seen = input; return input; } }, {
      components: { Card: {}, Text: {} }, registry,
    });
    render(page(node("card", "Card", [node("legacy", "Text")])));
    expect(seen.children).toEqual([]);
    expect(seen.slots.body).toHaveLength(1);
    expect(seen.slots.body[0]).toMatchObject({
      props: {}, children: [], slots: {}, node: { id: "legacy", type: "Text" },
      missing: false, parentId: "card", slotName: "body",
    });
  });

  it("reports missing component mappings or delegates to a host fallback", () => {
    const renderMissing = createSvelteRenderer<{ type: string; missing: boolean }>({
      createComponent: (input) => ({ type: input.node.type, missing: input.missing }),
      missingComponent: (type, input) => ({ type, missing: input.missing }),
    }, { components: {} });
    expect(renderMissing(page(node("x", "Unknown")))).toEqual({ type: "Unknown", missing: true });
    expect(() => createSvelteRenderer<{ type: string }>({ createComponent: (input) => ({ type: input.node.type }) }, { components: {} })(page(node("x", "Unknown"))))
      .toThrow('No Svelte component mapped for PageNode type "Unknown"');
  });
});
