import { describe, expect, it } from "vitest";
import { createRenderer, rendererTarget, renderTemplateArtifact, serializeTemplateArtifact } from "./index";

interface FixtureNode { id: string; type: string; props: Record<string, unknown>; children: FixtureNode[]; slots?: Record<string, FixtureNode[]> }
const node = (id: string, type: string, props: Record<string, unknown> = {}, children: FixtureNode[] = [], slots?: Record<string, FixtureNode[]>): FixtureNode => ({ id, type, props, children, ...(slots ? { slots } : {}) });
const page = (root: FixtureNode) => ({ version: "1.1.0", meta: {}, root });

const design = { schemaVersion: "1" as const, siteId: "test-site", tokens: {} };
describe("renderer-template", () => {
  it("declares the paired artifact target", () => {
    expect(rendererTarget).toEqual({ id: "template", kind: "artifact" });
  });

  it("preserves nested default children and named slots, retaining unknown component names", () => {
    const doc = page(node("root", "Unknown<Widget>", { title: "A&B" }, [node("child", "Text")], {
      header: [node("logo", "Logo")], footer: [node("foot", "Footer", {}, [node("deep", "Text")])],
    }));
    expect(createRenderer()(doc, design).root).toEqual({
      id: "root", type: "Unknown&lt;Widget&gt;", props: { title: "A&amp;B" },
      children: [{ id: "child", type: "Text", props: {}, children: [], slots: {} }],
      slots: {
        header: [{ id: "logo", type: "Logo", props: {}, children: [], slots: {} }],
        footer: [{ id: "foot", type: "Footer", props: {}, children: [{ id: "deep", type: "Text", props: {}, children: [], slots: {} }], slots: {} }],
      },
    });
  });

  it("uses renderer-core legacy single-slot projection without modifying the page", () => {
    const authored = node("card", "Card", {}, [node("legacy", "Text")]);
    const registry = {
      register() {}, unregister() {}, has: () => true, getAll: () => [],
      get: () => ({ type: "Card", displayName: "Card", fields: [], slots: [{ name: "body", label: "Body" }] }),
    };
    const result = renderTemplateArtifact(page(authored), design, { registry });
    expect(result.root.children).toEqual([]);
    expect(result.root.slots.body?.[0]?.id).toBe("legacy");
    expect(authored.children).toHaveLength(1);
    expect(authored.slots).toBeUndefined();
  });

  it("serializes deterministically and escapes markup-sensitive content and keys", () => {
    const one = page(node("<root>", "A&B", { z: "'\"", "<key>": "<script>&" }));
    const two = page(node("<root>", "A&B", { "<key>": "<script>&", z: "'\"" }));
    const json = serializeTemplateArtifact(one, design);
    expect(json).toBe(serializeTemplateArtifact(two, design));
    expect(json).toContain("&lt;root&gt;");
    expect(json).toContain("&lt;script&gt;&amp;");
    expect(JSON.parse(json).root.props).toEqual({ "&lt;key&gt;": "&lt;script&gt;&amp;", z: "&#39;&quot;" });
  });
});
