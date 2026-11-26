import { describe, expect, it } from "vitest";
import type { LiquidPageDocument } from "./index";
import { createLiquidArtifact, rendererTarget, serializeLiquidArtifact } from "./index";
type PageNode = LiquidPageDocument["root"];

const node = (id: string, type: string, props: Record<string, unknown> = {}, children: PageNode[] = [], slots?: PageNode["slots"]): PageNode => ({
  id, type, props, children, ...(slots ? { slots } : {}),
});
const page = (root: PageNode): LiquidPageDocument => ({ version: "1.1.0", meta: { title: "demo" }, root });

const registry = {
  register() {}, unregister() {}, has: () => true, getAll: () => [],
  get: (type: string) => type === "Card" ? { type: "Card", displayName: "Card", fields: [], slots: [{ name: "body", label: "Body" }] } : undefined,
};

const design = { schemaVersion: "1" as const, siteId: "test-site", tokens: {} };
describe("renderer-liquid", () => {
  it("declares the matching artifact target", () => {
    expect(rendererTarget).toEqual({ id: "liquid", kind: "artifact" });
  });

  it("preserves nested hierarchy, props, default children and named slots", () => {
    const document = page(node("root", "Layout", { z: 1, title: "Page" }, [
      node("nested", "Text", { value: "hello" }, [node("leaf", "Icon")]),
    ], { header: [node("logo", "Logo")] }));
    expect(createLiquidArtifact(document, design)).toEqual({
      format: "designos-liquid-artifact", version: 1,
      page: { version: "1.1.0", meta: { title: "demo" } },
      root: {
        id: "root", type: "Layout", props: { title: "Page", z: 1 },
        children: [{ id: "nested", type: "Text", props: { value: "hello" }, children: [{ id: "leaf", type: "Icon", props: {}, children: [], slots: {} }], slots: {} }],
        slots: { header: [{ id: "logo", type: "Logo", props: {}, children: [], slots: {} }] },
      },
    });
  });

  it("uses renderer-core legacy single-slot projection", () => {
    const document = page(node("card", "Card", {}, [node("legacy-child", "Text")]));
    const artifact = createLiquidArtifact(document, design, { registry });
    expect(artifact.root.children).toEqual([]);
    expect(artifact.root.slots.body[0].id).toBe("legacy-child");
    expect(document.root.children).toHaveLength(1);
  });

  it("serializes deterministically and escapes HTML-significant untrusted strings", () => {
    const unsafe = `</script><img src=x>&\u2028`;
    const document = page(node("r", "Text", { z: 1, a: unsafe }));
    const first = serializeLiquidArtifact(document, design);
    const reordered = page(node("r", "Text", { a: unsafe, z: 1 }));
    expect(first).toBe(serializeLiquidArtifact(reordered, design));
    expect(first).toContain("\\u003c/script\\u003e\\u003cimg src=x\\u003e\\u0026\\u2028");
    expect(first).not.toContain("</script>");
  });

  it("rejects cyclic prop data instead of producing a partial artifact", () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    expect(() => serializeLiquidArtifact(page(node("r", "X", { circular })), design)).toThrow(/cycles/);
  });
});
