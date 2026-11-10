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

  it("preserves the modeled component semantics in the Mitosis intermediate representation", () => {
    const semanticComponent: ComponentIR = {
      version: "0.1",
      name: "SemanticFixture",
      imports: [{ source: "./Card", names: ["Card"] }],
      props: [{ name: "label", type: "string", optional: true, defaultValue: "Start" }],
      state: [{ name: "count", type: "number", initialValue: "0" }],
      styles: ".fixture { color: red; }",
      metadata: { designosMarker: "component-metadata" },
      root: {
        kind: "fragment",
        children: [
          {
            kind: "element",
            tag: "button",
            attributes: [{ name: "onClick", binding: { kind: "event", eventName: "click", code: "props.onClick()", parameters: ["event"] } }],
            children: [{ kind: "text", value: "button-text" }],
          },
          {
            kind: "component",
            name: "Card",
            attributes: [{ name: "title", binding: { kind: "expression", code: "props.label" } }],
            slots: { footer: [{ kind: "text", value: "slot-content" }] },
          },
          {
            kind: "conditional",
            condition: { kind: "expression", code: "state.count > 0" },
            then: [{ kind: "text", value: "visible-content" }],
            otherwise: [{ kind: "text", value: "fallback-content" }],
          },
          {
            kind: "loop",
            collection: { kind: "expression", code: "props.items" },
            itemName: "item",
            indexName: "itemIndex",
            children: [{ kind: "expression", binding: { kind: "expression", code: "item" } }],
          },
        ],
      },
    };
    const mitosis = componentIRToMitosis(semanticComponent);

    expect(mitosis.imports).toEqual([{ path: "./Card", imports: { Card: "Card" } }]);
    expect(mitosis.inputs).toEqual([{ name: "label", defaultValue: "Start" }]);
    expect(mitosis.props.label.optional).toBe(true);
    expect(mitosis.defaultProps.label.code).toBe('"Start"');
    expect(mitosis.state.count.code).toBe("0");
    expect(mitosis.style).toBe(".fixture { color: red; }");
    expect(mitosis.meta.designosMarker).toBe("component-metadata");
    expect(mitosis.children[0].bindings.onClick).toMatchObject({
      code: "props.onClick()",
      bindingType: "function",
      arguments: ["event"],
    });
    expect(mitosis.children[1].slots.footer[0].properties._text).toBe("slot-content");
    expect(mitosis.children[2]).toMatchObject({
      name: "Show",
      bindings: { when: { code: "state.count > 0" } },
      slots: { fallback: [{ properties: { _text: "fallback-content" } }] },
    });
    expect(mitosis.children[3]).toMatchObject({
      name: "For",
      scope: { forName: "item", indexName: "itemIndex" },
      bindings: { each: { code: "props.items" } },
    });

    const compiler = createMitosisCompiler();
    for (const target of mitosisTargets) {
      const result = compiler.get(target).generate({ target, component: semanticComponent, options: { prettier: false } });
      expect(result.files.length, target).toBeGreaterThan(0);
      expect(result.files.every((file) => file.contents.length > 0), target).toBe(true);
      expect(result.diagnostics.map((item) => item.code), target).toContain("MITOSIS_TARGET_SEMANTICS_UNVERIFIED");
      expect(result.diagnostics.map((item) => item.code), target).toContain("MITOSIS_PROP_TYPE_NOT_PRESERVED");
      expect(result.diagnostics.map((item) => item.code), target).toContain("MITOSIS_STATE_TYPE_NOT_PRESERVED");
      const repeated = compiler.get(target).generate({ target, component: semanticComponent, options: { prettier: false } });
      expect(repeated.files, target).toEqual(result.files);
    }
  });
});
