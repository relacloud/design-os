import { describe, expect, it } from "vitest";
import { createQwikRenderer, rendererTarget } from "./index";

type PageNode = { id: string; type: string; props: Record<string, unknown>; children: PageNode[]; slots?: Record<string, PageNode[]> };
type PageDocument = { version: string; meta: Record<string, unknown>; root: PageNode };

const node = (id: string, type: string, children: PageNode[] = [], slots?: PageNode["slots"]): PageNode => ({
  id, type, props: { id: `prop-${id}` }, children, ...(slots ? { slots } : {}),
});
const page = (root: PageNode): PageDocument => ({ version: "1.1.0", meta: {}, root });

const registry = {
  register() {}, unregister() {}, has: () => true, getAll: () => [],
  get: (type: string) => type === "Card"
    ? { type: "Card", displayName: "Card", fields: [], slots: [{ name: "body", label: "Body" }] }
    : undefined,
};

describe("renderer-qwik", () => {
  it("declares the matching runtime target", () => {
    expect(rendererTarget).toEqual({ id: "qwik", kind: "runtime" });
  });

  it("maps nested nodes into host components with default children and named slots", () => {
    const seen: Array<{ type: string; props: Record<string, unknown> }> = [];
    const component = (type: string) => (props: Record<string, unknown>) => {
      const value = { type, props };
      seen.push(value);
      return value;
    };
    const render = createQwikRenderer({ components: {
      Layout: component("Layout"), Card: component("Card"), Text: component("Text"), Logo: component("Logo"),
    }, registry });
    const root = node("root", "Layout", [node("card", "Card", [node("legacy", "Text")], {
      header: [node("logo", "Logo")],
    })]);

    const result = render(page(root)) as { type: string; props: Record<string, unknown> };
    expect(result.type).toBe("Layout");
    const card = (result.props.children as Array<{ type: string; props: Record<string, unknown> }>)[0];
    expect(card.type).toBe("Card");
    expect(card.props.children).toEqual([]); // renderer-core projects legacy children to Card.body
    expect(card.props.slots).toMatchObject({
      body: [{ type: "Text", props: { designosId: "legacy" } }],
      header: [{ type: "Logo", props: { designosId: "logo" } }],
    });
    expect(result.props.designosId).toBe("root");
    expect(seen.map(({ type }) => type)).toEqual(["Text", "Logo", "Card", "Layout"]);
  });

  it("throws clearly for missing component mappings by default", () => {
    const render = createQwikRenderer({ components: {} });
    expect(() => render(page(node("missing-id", "Unknown")))).toThrow(
      'No Qwik component mapped for DesignOS node type "Unknown" (id "missing-id")',
    );
  });

  it("allows a host-defined missing-component fallback", () => {
    const fallback = (view: { node: PageNode }) => ({ missing: view.node.type });
    const render = createQwikRenderer({ components: {}, onMissingComponent: fallback });
    expect(render(page(node("x", "Unknown")))).toEqual({ missing: "Unknown" });
  });
});
