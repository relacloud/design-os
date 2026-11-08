import { describe, expect, it } from "vitest";
import { ComponentRegistry } from "@designos/core";
import type { ComponentManifest, PageNode } from "@designos/core";
import { getSlotDropError, getSourceSlotRemovalError } from "./validate-slot-drop";

const text: ComponentManifest = { type: "Text", displayName: "Text", fields: [] };
const image: ComponentManifest = { type: "Image", displayName: "Image", fields: [] };
const host: ComponentManifest = {
  type: "Host",
  displayName: "Host",
  fields: [],
  slots: [
    { name: "main", label: "Main", maxChildren: 1, allowedComponents: ["Text"] },
    { name: "required", label: "Required", minChildren: 1, defaultChildren: [{ id: "seed", type: "Text", props: {}, children: [] }] },
  ],
};

function setup() {
  const registry = new ComponentRegistry();
  registry.register(text);
  registry.register(image);
  registry.register(host);
  const root: PageNode = {
    id: "host", type: "Host", props: {}, children: [],
    slots: {
      main: [],
      required: [{ id: "required-text", type: "Text", props: {}, children: [] }],
    },
  };
  return { registry, root };
}

describe("slot drop validation", () => {
  it("returns readable errors for undeclared slots, disallowed types, and full regions", () => {
    const { registry, root } = setup();
    expect(getSlotDropError(root, registry, "host", "missing", "Text")).toContain("not declared");
    expect(getSlotDropError(root, registry, "host", "main", "Image")).toBe("'Image' is not allowed in Main.");
    expect(getSlotDropError(root, registry, "host", "main", "Text")).toBeUndefined();

    const full = { ...root, slots: { ...root.slots, main: [{ id: "one", type: "Text", props: {}, children: [] }] } };
    expect(getSlotDropError(full, registry, "host", "main", "Text")).toBe("Main allows at most 1 child(ren).");
  });

  it("prevents a move or removal that would violate a source slot minimum", () => {
    const { registry, root } = setup();
    const source = { parentId: "host", slotName: "required" };
    expect(getSlotDropError(root, registry, "host", "main", "Text", source)).toBe("Required requires at least 1 child(ren).");
    expect(getSourceSlotRemovalError(root, registry, source)).toBe("Required requires at least 1 child(ren).");
    expect(getSourceSlotRemovalError(root, registry, { parentId: "host" })).toBeUndefined();
  });
});
