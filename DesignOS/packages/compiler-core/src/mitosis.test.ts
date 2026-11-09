import { describe, expect, it } from "vitest";
import { componentIRToMitosis, createMitosisCompiler, compileComponent, mitosisTargets, mitosisTargetCapabilities } from "./index";
import type { ComponentIR } from "./index";

const component: ComponentIR = {
  version: "0.1",
  name: "HelloWorld",
  imports: [],
  props: [{ name: "title", type: "string", defaultValue: "Hello" }],
  state: [],
  root: {
    kind: "element",
    tag: "div",
    attributes: [{ name: "class", value: "greeting" }],
    children: [
      { kind: "expression", binding: { kind: "expression", code: "props.title" } },
      { kind: "conditional", condition: { kind: "expression", code: "props.title" }, then: [{ kind: "text", value: "!" }] },
      { kind: "loop", collection: { kind: "expression", code: "props.items" }, itemName: "item", indexName: "i", children: [{ kind: "expression", binding: { kind: "expression", code: "item" } }] },
    ],
  },
};

describe("Mitosis compiler integration", () => {
  it("maps the neutral DesignOS IR into a complete Mitosis component", () => {
    const parsed = componentIRToMitosis(component);
    expect(parsed["@type"]).toBe("@builder.io/mitosis/component");
    expect(parsed.children[0].children).toHaveLength(3);
    expect(parsed.children[0].children[1].name).toBe("Show");
    expect(parsed.children[0].children[2].name).toBe("For");
  });

  it("registers and generates code for every Mitosis target", () => {
    const registry = createMitosisCompiler();
    expect(registry.names()).toEqual([...mitosisTargets]);
    for (const target of mitosisTargets) {
      expect(mitosisTargetCapabilities[target]).toEqual({
        generation: "smoke-tested",
        semanticParity: "unverified",
        sourceMaps: "unverified",
        diagnostics: "partial",
      });
      const result = registry.get(target).generate({ target, component, options: { prettier: false } });
      expect(result.files.length, target).toBeGreaterThan(0);
      expect(result.files[0].contents.length, target).toBeGreaterThan(0);
      expect(result.diagnostics.map((diagnostic) => diagnostic.code), target).toEqual([
        "MITOSIS_TARGET_SEMANTICS_UNVERIFIED",
        "MITOSIS_PROP_TYPE_NOT_PRESERVED",
      ]);
      const repeated = registry.get(target).generate({ target, component, options: { prettier: false } });
      expect(repeated.files, target).toEqual(result.files);
    }
  });

  it("runs through the normal DesignOS compile pipeline", async () => {
    const result = await compileComponent(component, createMitosisCompiler(), { target: "react", targetOptions: { prettier: false } });
    expect(result.files[0].path).toBe("HelloWorld.tsx");
    expect(result.files[0].contents).toContain("HelloWorld");
    expect(result.diagnostics.map((diagnostic) => diagnostic.code)).toContain("MITOSIS_TARGET_SEMANTICS_UNVERIFIED");
  });

  it("warns when typed state is omitted by the Mitosis bridge", () => {
    const result = createMitosisCompiler().get("react").generate({
      target: "react",
      component: { ...component, state: [{ name: "count", type: "number", initialValue: "0" }] },
      options: { prettier: false },
    });

    expect(result.diagnostics.map((diagnostic) => diagnostic.code)).toContain("MITOSIS_STATE_TYPE_NOT_PRESERVED");
    expect(result.diagnostics.find((diagnostic) => diagnostic.code === "MITOSIS_STATE_TYPE_NOT_PRESERVED")?.path).toBe("state.count.type");
  });
});
