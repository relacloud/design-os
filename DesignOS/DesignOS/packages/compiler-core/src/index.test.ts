import { describe, expect, it } from "vitest";
import { compileComponent, TargetRegistry, pageNodeToComponentIR, validateComponentIR } from "./index";

describe("compiler-core", () => {
  it("validates a component IR and detects duplicate props", () => {
    const diagnostics = validateComponentIR({ version: "0.1", name: "Hero", imports: [], props: [{ name: "title" }, { name: "title" }], state: [], root: { kind: "element", tag: "section" } });
    expect(diagnostics.some((diagnostic) => diagnostic.code === "DUPLICATE_PROP")).toBe(true);
  });

  it("adapts a DesignOS node without changing the page model", () => {
    const component = pageNodeToComponentIR({ id: "hero-1", type: "Hero", props: { title: "Hello" }, children: [] });
    expect(component.name).toBe("Hero");
    expect(component.metadata?.sourceNodeId).toBe("hero-1");
  });

  it("registers targets by name", () => {
    const registry = new TargetRegistry();
    registry.register({ name: "react", generate: () => ({ target: "react", files: [], diagnostics: [] }) });
    expect(registry.names()).toEqual(["react"]);
  });

  it("isolates nested authored IR from plugin mutations", async () => {
    const component = {
      version: "0.1" as const,
      name: "Hero",
      imports: [],
      props: [{ name: "settings", defaultValue: { label: "authored" } }],
      state: [],
      root: { kind: "element" as const, tag: "section", attributes: [{ name: "class", value: "authored" }] },
    };
    const registry = new TargetRegistry();
    registry.register({ name: "react", generate: () => ({ target: "react", files: [], diagnostics: [] }) });

    await compileComponent(component, registry, {
      target: "react",
      plugins: [{
        name: "nested-mutation",
        beforeNormalize(workingCopy) {
          (workingCopy.props[0].defaultValue as { label: string }).label = "plugin";
          if (workingCopy.root.kind === "element") workingCopy.root.attributes![0].value = "plugin";
          return workingCopy;
        },
      }],
    });

    expect(component.props[0].defaultValue).toEqual({ label: "authored" });
    expect(component.root.attributes?.[0].value).toBe("authored");
  });

  it("runs ordered async plugin hooks around generation and propagates failures", async () => {
    const events: string[] = [];
    const component = { version: "0.1" as const, name: "Hero", imports: [], props: [], state: [], root: { kind: "element" as const, tag: "section" } };
    const registry = new TargetRegistry();
    registry.register({ name: "react", generate: () => { events.push("generate"); return { target: "react", files: [], diagnostics: [] }; } });

    await compileComponent(component, registry, {
      target: "react",
      plugins: [
        { name: "later", order: 10, beforeNormalize: () => { events.push("later:beforeNormalize"); }, afterNormalize: () => { events.push("later:afterNormalize"); }, beforeGenerate: async () => { await Promise.resolve(); events.push("later:beforeGenerate"); }, afterGenerate: async () => { await Promise.resolve(); events.push("later:afterGenerate"); } },
        { name: "earlier", order: -1, beforeNormalize: () => { events.push("earlier:beforeNormalize"); }, afterNormalize: () => { events.push("earlier:afterNormalize"); }, beforeGenerate: async () => { await Promise.resolve(); events.push("earlier:beforeGenerate"); }, afterGenerate: async () => { await Promise.resolve(); events.push("earlier:afterGenerate"); } },
      ],
    });

    expect(events).toEqual([
      "earlier:beforeNormalize", "later:beforeNormalize",
      "earlier:afterNormalize", "later:afterNormalize",
      "earlier:beforeGenerate", "later:beforeGenerate", "generate",
      "earlier:afterGenerate", "later:afterGenerate",
    ]);
    await expect(compileComponent(component, registry, {
      target: "react",
      plugins: [{ name: "failure", beforeGenerate: async () => { throw new Error("plugin failed"); } }],
    })).rejects.toThrow("plugin failed");
  });
});
