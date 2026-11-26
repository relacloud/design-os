import { describe, expect, it } from "vitest";
import { ComponentRegistry } from "@designos/core";
import { renderBuilderArtifact, rendererTarget, serializeBuilderArtifact } from "./index";

const node = (id: string, type: string, props: Record<string, unknown> = {}, children: any[] = [], slots?: Record<string, any[]>) => ({ id, type, props, children, ...(slots ? { slots } : {}) });
const design = { schemaVersion: "1" as const, siteId: "test-site", tokens: {} };
const doc = (root: any) => ({ version: "1", meta: { title: "Demo" }, root });

describe("renderer-builder", () => {
  it("declares its target and emits a nested artifact with props and named slots", () => {
    const result = renderBuilderArtifact(doc(node("root", "Page", { title: "A & <B>" }, [node("plain", "Text", { text: "hello" })], { footer: [node("foot", "Button", { label: "Go" })] })) as any, design);
    expect(rendererTarget).toEqual({ id: "builder", kind: "artifact" });
    expect(result).toEqual({
      format: "designos-builder-artifact", formatVersion: 1,
      page: { version: "1", meta: { title: "Demo" }, root: {
        id: "root", component: "Page", props: { title: "A & <B>" },
        children: [{ id: "plain", component: "Text", props: { text: "hello" }, children: [], slots: {} }],
        slots: { footer: [{ id: "foot", component: "Button", props: { label: "Go" }, children: [], slots: {} }] },
      } },
    });
  });

  it("delegates legacy single-slot child projection to renderer-core", () => {
    const registry = new ComponentRegistry();
    registry.register({ type: "Panel", displayName: "Panel", fields: [], slots: [{ name: "content", label: "Content" }] });
    const result = renderBuilderArtifact(doc(node("p", "Panel", {}, [node("legacy", "Text")] )) as any, design, { registry });
    expect(result.page.root.children).toEqual([]);
    expect(result.page.root.slots.content[0].id).toBe("legacy");
  });

  it("serializes deterministically, escaping JSON strings and retaining unknown component names", () => {
    const document = doc(node("root", "Unregistered", { z: 2, a: "</script>\n\"" })) as any;
    const once = serializeBuilderArtifact(document, design);
    expect(serializeBuilderArtifact(document, design)).toBe(once);
    expect(once).toContain("\\n");
    expect(JSON.parse(once).page.root.props.a).toBe("</script>\n\"");
    expect(JSON.parse(once).page.root.component).toBe("Unregistered");
  });

  it("rejects non-JSON prop values rather than silently losing them", () => {
    expect(() => renderBuilderArtifact(doc(node("root", "Thing", { value: Number.NaN })) as any, design)).toThrow(/non-finite number/);
  });
});
