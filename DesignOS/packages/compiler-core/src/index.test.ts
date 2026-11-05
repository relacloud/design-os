import { describe, expect, it } from "vitest";
import { TargetRegistry, pageNodeToComponentIR, validateComponentIR } from "./index";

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
});
