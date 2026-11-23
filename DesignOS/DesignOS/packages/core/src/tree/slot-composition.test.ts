import { describe, expect, it } from "vitest";
import { ComponentRegistry } from "../registry/component-registry";
import { ComponentManifestSchema } from "../schemas/component.schema";
import { PageNodeSchema } from "../schemas/node.schema";
import type { ComponentManifest } from "../types/component";
import type { PageNode } from "../types/node";
import { createNodeFromManifest } from "../factories/create-node-from-manifest";
import { migrateLegacyChildrenToSlots } from "../migrations/migrate-legacy-children-to-slots";
import { validateComponentManifest } from "../validation/validate-component";
import { validatePageAgainstRegistry } from "../validation/validate-page-registry";
import { addNode } from "./add-node";
import { cloneNode } from "./clone-node";
import { duplicateNode } from "./duplicate-node";
import { findNode } from "./find-node";
import { moveNode } from "./move-node";
import { removeNode } from "./remove-node";
import { reorderNode } from "./reorder-node";
import { updateNode } from "./update-node";

const textManifest: ComponentManifest = { type: "Text", displayName: "Text", fields: [] };
const imageManifest: ComponentManifest = { type: "Image", displayName: "Image", fields: [] };
const shellManifest: ComponentManifest = {
  type: "Shell",
  displayName: "Shell",
  fields: [],
  slots: [
    { name: "header", label: "Header", maxChildren: 1, allowedComponents: ["Text"] },
    { name: "body", label: "Body", minChildren: 1, defaultChildren: [{ id: "default", type: "Text", props: {}, children: [] }] },
    { name: "footer", label: "Footer" },
  ],
};

function makeRegistry(...manifests: ComponentManifest[]) {
  const registry = new ComponentRegistry();
  registry.register({ type: "Page", displayName: "Page", fields: [], capabilities: { canHaveChildren: true } });
  for (const manifest of manifests) registry.register(manifest);
  return registry;
}

const node = (id: string, type = "Text"): PageNode => ({ id, type, props: {}, children: [] });

function sampleTree(): PageNode {
  return {
    id: "root",
    type: "Page",
    props: {},
    children: [{
      id: "shell",
      type: "Shell",
      props: {},
      children: [],
      slots: { header: [node("h1"), node("h2")], body: [node("b1")] },
    }],
  };
}

describe("named slot composition", () => {
  it("schemas and initializes slots while cloning default child IDs per instance", () => {
    const first = createNodeFromManifest(shellManifest);
    const second = createNodeFromManifest(shellManifest);
    expect(PageNodeSchema.safeParse(first).success).toBe(true);
    expect(ComponentManifestSchema.safeParse(shellManifest).success).toBe(true);
    expect(first.slots?.header).toEqual([]);
    expect(first.slots?.body).toHaveLength(1);
    expect(first.slots?.footer).toEqual([]);
    expect(first.slots?.body?.[0].id).not.toBe("default");
    expect(first.slots?.body?.[0].id).not.toBe(second.slots?.body?.[0].id);
    const restored = PageNodeSchema.parse(JSON.parse(JSON.stringify(first)));
    expect(restored.slots?.body?.[0].type).toBe("Text");
    expect(restored.slots?.footer).toEqual([]);
    expect(PageNodeSchema.safeParse({ ...first, slots: { broken: [1] } }).success).toBe(false);
  });

  it("validates declared names, cardinality, accepted child types, and nested descendants", () => {
    const registry = makeRegistry(textManifest, imageManifest, shellManifest);
    const root = sampleTree();
    const valid = { ...root, children: [{ ...root.children[0], slots: { header: [node("h1")], body: [node("b1")] } }] };
    expect(validatePageAgainstRegistry(valid, registry)).toEqual([]);

    const invalid = { ...root, children: [{ ...root.children[0], slots: { header: [node("h1"), node("h2"), node("bad", "Image")], body: [] } }] };
    const messages = validatePageAgainstRegistry(invalid, registry).map((issue) => issue.message);
    expect(messages).toContain("Slot 'header' allows at most 1 child(ren)");
    expect(messages).toContain("Component 'Image' is not allowed in slot 'header'");
    expect(messages).toContain("Slot 'body' requires at least 1 child(ren)");

    const unknown = { ...root, children: [{ ...root.children[0], slots: { madeUp: [node("x")] } }] };
    expect(validatePageAgainstRegistry(unknown, registry).some((issue) => issue.message.includes("not declared"))).toBe(true);
  });

  it("applies safe immutable lookup, insert, update, move, reorder, duplicate, remove, and clone operations", () => {
    const root = sampleTree();
    expect(findNode(root, "b1")?.parent?.id).toBe("shell");
    expect(findNode(root, "missing")).toBeUndefined();

    const added = addNode(root, "shell", node("h3"), "header");
    expect(added.children[0].slots?.header).toHaveLength(3);
    expect(root.children[0].slots?.header).toHaveLength(2);

    const reordered = reorderNode(root, "shell", 0, 1, "header");
    expect(reordered.children[0].slots?.header?.map((item) => item.id)).toEqual(["h2", "h1"]);

    const moved = moveNode(root, "h1", "shell", "body");
    expect(moved.children[0].slots?.header?.map((item) => item.id)).toEqual(["h2"]);
    expect(moved.children[0].slots?.body?.map((item) => item.id)).toEqual(["b1", "h1"]);
    expect(root.children[0].slots?.header).toHaveLength(2);

    const duplicated = duplicateNode(root, "h1");
    const duplicateHeader = duplicated.children[0].slots?.header ?? [];
    expect(duplicateHeader).toHaveLength(3);
    expect(duplicateHeader[1].id).not.toBe("h1");
    expect(removeNode(duplicated, "h2").children[0].slots?.header?.some((item) => item.id === "h2")).toBe(false);
    expect(findNode(updateNode(root, "b1", (current) => ({ ...current, props: { updated: true } })), "b1")?.node.props).toEqual({ updated: true });
    expect(cloneNode(root).children[0].slots?.body?.[0].id).not.toBe("b1");
    expect(findNode(moveNode(root, "shell", "h1"), "shell")?.node.id).toBe("shell");
  });

  it("only migrates legacy children when one named slot is unambiguous", () => {
    const registry = makeRegistry(textManifest, {
      type: "OneSlot", displayName: "One slot", fields: [], slots: [{ name: "content", label: "Content" }],
    }, {
      type: "TwoSlots", displayName: "Two slots", fields: [], slots: [{ name: "left", label: "Left" }, { name: "right", label: "Right" }],
    });
    const page = {
      version: "1.0.0",
      meta: { title: "Legacy" },
      root: {
        id: "root", type: "Page", props: {}, children: [
          { id: "one", type: "OneSlot", props: {}, children: [node("legacy")] },
          { id: "two", type: "TwoSlots", props: {}, children: [node("ambiguous")] },
        ],
      },
    };
    const migrated = migrateLegacyChildrenToSlots(page, registry);
    expect(migrated.version).toBe("1.1.0");
    expect(migrated.root.children[0].children).toEqual([]);
    expect(migrated.root.children[0].slots?.content?.[0].id).toBe("legacy");
    expect(migrated.root.children[1].children[0].id).toBe("ambiguous");
    expect(migrateLegacyChildrenToSlots(migrated, registry)).toBe(migrated);
    expect(() => migrateLegacyChildrenToSlots({ ...page, version: "9.0.0" }, registry)).toThrow(/Cannot migrate page schema/);
  });

  it("reports invalid slot descriptor combinations", () => {
    const result = validateComponentManifest({
      type: "Bad", displayName: "Bad", fields: [],
      slots: [{ name: "body", label: "Body", minChildren: 2, maxChildren: 1, allowedComponents: ["Text"], disallowedComponents: ["Text"] }],
    });
    expect(result.valid).toBe(false);
    expect(result.issues.length).toBeGreaterThanOrEqual(2);
  });
});
