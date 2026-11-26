import { describe, expect, it } from "vitest";
import { createSwiftRenderer, rendererTarget, SwiftMissingComponentError } from "./index";
import type { SwiftPageDocument } from "./index";

const page: SwiftPageDocument = {
  version: "1",
  meta: { title: "test" },
  root: {
    id: "root",
    type: "Shell",
    props: { tone: "warm" },
    children: [],
    slots: {
      header: [{ id: "title", type: "Label", props: { text: "Hello" }, children: [] }],
      footer: [{ id: "foot", type: "Label", props: { text: "Bye" }, children: [] }],
    },
  },
};

const design = { schemaVersion: "1" as const, siteId: "test-site", tokens: {} };
describe("renderer-swift", () => {
  it("declares the matching compiler runtime target", () => {
    expect(rendererTarget).toEqual({ id: "swift", kind: "runtime" });
  });

  it("maps nested nodes to an injected runtime tree preserving props and named slots", () => {
    const shell = { name: "HostShell" };
    const label = { name: "HostLabel" };
    const result = createSwiftRenderer({ Shell: shell, Label: label })(page, design);

    expect(result.kind).toBe("swift-component");
    expect(result.component).toBe(shell);
    expect(result.props).toEqual({ tone: "warm" });
    expect(result.children).toEqual([]);
    expect(Object.keys(result.slots)).toEqual(["header", "footer"]);
    expect(result.slots.header[0]).toMatchObject({
      kind: "swift-component", component: label, nodeId: "title", props: { text: "Hello" },
      parentId: "root", slotName: "header",
    });
  });

  it("uses renderer-core legacy projection for a sole declared named slot", () => {
    const legacy: SwiftPageDocument = {
      ...page,
      root: { id: "root", type: "Card", props: {}, children: [
        { id: "body", type: "Label", props: { text: "Body" }, children: [] },
      ] },
    };
    const registry = {
      get: (type: string) => type === "Card"
        ? { type: "Card", slots: [{ name: "content" }], capabilities: { canHaveChildren: false } }
        : undefined,
    } as never;
    const result = createSwiftRenderer({ Card: "CardView", Label: "TextView" }, { registry })(legacy, design);
    expect(result.children).toEqual([]);
    expect(result.slots.content[0]).toMatchObject({ nodeId: "body", slotName: "content", parentId: "root" });
    expect(legacy.root.children).toHaveLength(1);
  });

  it("preserves descendants under placeholder missing-component nodes by default", () => {
    const result = createSwiftRenderer({})(page, design);
    expect(result.kind).toBe("missing-component");
    expect(result.slots.header[0]).toMatchObject({ kind: "missing-component", componentType: "Label" });
  });

  it("can fail explicitly when a component mapping is missing", () => {
    expect(() => createSwiftRenderer({}, { missingComponent: "error" })(page, design))
      .toThrow(SwiftMissingComponentError);
  });
});
