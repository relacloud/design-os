import { describe, expect, it } from "vitest";
import { createMarkoRenderer, rendererTarget } from "./index";

type TestNode = { id: string; type: string; children: TestNode[]; props: Record<string, unknown>; slots?: Record<string, TestNode[]> };
const node = (id: string, type: string, children: TestNode[] = [], slots?: Record<string, TestNode[]>, props: Record<string, unknown> = {}): TestNode => ({
  id, type, children, props, ...(slots ? { slots } : {}),
});
const page = (root: TestNode) => ({ version: "1", meta: { title: "test" }, root });

const design = { schemaVersion: "1" as const, siteId: "test-site", tokens: {} };
describe("renderer-marko", () => {
  it("declares the matching compiler target and adapter kind", () => {
    expect(rendererTarget).toEqual({ id: "marko", kind: "runtime" });
  });

  it("maps nested nodes, props, default children, named slots, and location through the host bridge", () => {
    const calls: Array<{ type: string; input: any }> = [];
    const render = createMarkoRenderer({
      resolveComponent: (type) => type,
      createElement: (component, input) => {
        calls.push({ type: component, input });
        return { type: component, ...input };
      },
    });
    const result: any = render(page(node("root", "Shell", [node("child", "Text", [], undefined, { value: "hello" })], {
      header: [node("head", "Heading")],
    })), design);
    expect(result.type).toBe("Shell");
    expect(result.children).toHaveLength(1);
    expect(result.children[0]).toMatchObject({ type: "Text", props: { value: "hello" }, parentId: "root" });
    expect(result.slots.header[0]).toMatchObject({ type: "Heading", parentId: "root", slotName: "header" });
    expect(calls.map((call) => call.type)).toEqual(["Text", "Heading", "Shell"]);
    expect(calls.at(-1)?.input.nodeId).toBe("root");
  });

  it("uses renderer-core legacy single-slot projection before calling the host", () => {
    const render = createMarkoRenderer({
      resolveComponent: (type) => type,
      createElement: (component, input) => ({ component, ...input }),
    }, {
      registry: { get: () => ({ slots: [{ name: "body" }], capabilities: { canHaveChildren: false } }) } as any,
    });
    const result: any = render(page(node("root", "Card", [node("legacy", "Text")])), design);
    expect(result.children).toEqual([]);
    expect(result.slots.body[0].component).toBe("Text");
    expect(result.slots.body[0].slotName).toBe("body");
  });

  it("supports an explicit missing-component fallback and otherwise throws", () => {
    const fallback = createMarkoRenderer({
      resolveComponent: () => undefined,
      createElement: (_component, input) => input,
      onMissingComponent: (type, input) => ({ missing: type, input }),
    });
    expect(fallback(page(node("x", "Unknown")), design)).toMatchObject({ missing: "Unknown", input: { nodeId: "x" } });
    const strict = createMarkoRenderer({ resolveComponent: () => undefined, createElement: () => null });
    expect(() => strict(page(node("x", "Unknown")), design)).toThrow('no component registered for PageNode type "Unknown"');
  });
});
