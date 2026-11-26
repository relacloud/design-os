import { describe, expect, it } from "vitest";
import type { PageDocument, PageNode } from "@designos/core";
import { AngularMissingComponentError, createAngularRenderer, rendererTarget } from "./index";

const child = (id: string, type: string, props: Record<string, unknown> = {}): PageNode => ({ id, type, props, children: [] });
const page = (root: PageNode): PageDocument => ({ version: "1.1.0", meta: {}, root });
const registry = {
  register() {}, unregister() {}, has: () => true, getAll: () => [],
  get: (type: string) => type === "Card"
    ? { type: "Card", displayName: "Card", fields: [], capabilities: { canHaveChildren: true }, slots: [{ name: "body", label: "Body" }] }
    : undefined,
};

const design = { schemaVersion: "1" as const, siteId: "test-site", tokens: {} };
describe("renderer-angular", () => {
  it("identifies the Angular runtime target", () => {
    expect(rendererTarget).toEqual({ id: "angular", kind: "runtime" });
  });

  it("maps components and preserves nested default children and named slots", () => {
    const Card = class Card {};
    const Text = class Text {};
    const Logo = class Logo {};
    const tree = createAngularRenderer({ Card, Text, Logo }, { registry })(page({
      id: "root", type: "Card", props: { title: "hello" },
      children: [child("main", "Text", { value: "main content" })],
      slots: { header: [child("head", "Logo")] },
    }), design);

    expect(tree).toMatchObject({
      kind: "angular-component", component: Card, componentType: "Card", nodeId: "root",
      inputs: { title: "hello" },
      children: [{ kind: "angular-component", component: Text, nodeId: "main", parentId: "root", inputs: { value: "main content" } }],
      slots: { header: [{ kind: "angular-component", component: Logo, nodeId: "head", parentId: "root", slotName: "header" }] },
    });
  });

  it("honors renderer-core legacy projection of children into one declared slot", () => {
    const tree = createAngularRenderer({ Card: "Card", Text: "Text" }, { registry: {
      ...registry,
      get: (type: string) => type === "Card"
        ? { type: "Card", displayName: "Card", fields: [], slots: [{ name: "body", label: "Body" }] }
        : undefined,
    } })(page({
      id: "card", type: "Card", props: {}, children: [child("body", "Text")],
    }), design);
    expect(tree.children).toEqual([]);
    expect(tree.slots.body[0]?.nodeId).toBe("body");
  });

  it("returns an explicit missing-component node by default and can throw", () => {
    const document = page({ id: "unknown-node", type: "Unknown", props: { x: 1 }, children: [] });
    expect(createAngularRenderer({})(document, design)).toMatchObject({
      kind: "missing-component", component: null, componentType: "Unknown", nodeId: "unknown-node", inputs: { x: 1 },
    });
    expect(() => createAngularRenderer({}, { missingComponent: "error" })(document, design))
      .toThrowError(AngularMissingComponentError);
  });
});
