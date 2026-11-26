import { describe, expect, it } from "vitest";
import type { PageDocument, PageNode } from "@designos/core";
import { renderMitosisArtifact, rendererTarget, serializeMitosisArtifact } from "./index";

const child = (id: string, type: string, props: Record<string, unknown> = {}): PageNode => ({ id, type, props, children: [] });
const page = (root: PageNode): PageDocument => ({ version: "1.1.0", meta: { title: "A <page>" }, root });

const design = { schemaVersion: "1" as const, siteId: "test-site", tokens: {} };
describe("renderer-mitosis artifact", () => {
  it("declares the matching artifact target", () => {
    expect(rendererTarget).toEqual({ id: "mitosis", kind: "artifact" });
  });

  it("preserves nested default children and named slots and deterministically orders keys", () => {
    const root = child("root", "Layout", { z: 1, a: "<script>" });
    root.children.push(child("main", "Text", { text: "hello" }));
    root.slots = { footer: [child("foot", "Button")], header: [child("head", "Logo")] };
    const artifact = renderMitosisArtifact(page(root), design);
    expect(artifact.root).toMatchObject({
      name: "Layout", id: "root", props: { a: "<script>", z: 1 },
      children: [{ name: "Text", id: "main" }],
      slots: { header: [{ name: "Logo", id: "head" }], footer: [{ name: "Button", id: "foot" }] },
    });
    const json = serializeMitosisArtifact(page(root), design);
    expect(json).toContain('"a": "<script>"');
    expect(json).toBe(serializeMitosisArtifact(page(root), design));
  });

  it("uses renderer-core registry rules to project legacy children into a sole named slot", () => {
    const root = child("card", "Card");
    root.children = [child("legacy-child", "Text")];
    const registry = {
      register() {}, unregister() {}, has: () => true, getAll: () => [],
      get: () => ({ type: "Card", displayName: "Card", fields: [], slots: [{ name: "body", label: "Body" }] }),
    };
    const output = renderMitosisArtifact(page(root), design, { registry });
    expect(output.root.children).toEqual([]);
    expect(output.root.slots.body.map((node) => node.id)).toEqual(["legacy-child"]);
    expect(root.children).toHaveLength(1);
  });

  it("serializes untrusted text as JSON data and safely normalizes non-JSON props", () => {
    const props: Record<string, unknown> = { value: '</script>\n"quoted"', fn: () => "ignored", dangerous: 4 };
    props.self = props;
    const root = child("root", "Widget", props);
    const output = serializeMitosisArtifact(page(root), design);
    expect(output).toContain('\\n\\"quoted\\"');
    expect(output).toContain("[Circular]");
    expect(output).not.toContain('"fn"');
    expect(JSON.parse(output).root.props.value).toBe('</script>\n"quoted"');
  });
});
