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

const targetsWithPropTypes = new Set(["preact", "qwik", "react", "reactNative", "rsc", "solid", "taro"]);
const targetsWithStateTypes = new Set(["angular", "preact", "react", "reactNative", "rsc", "taro"]);
const targetsWithPropDefaults = new Set(["alpine", "angular", "builder", "customElement", "html", "liquid", "lit", "marko", "mitosis", "preact", "qwik", "react", "reactNative", "rsc", "solid", "stencil", "svelte", "swift", "taro", "template", "vue", "webcomponent"]);

describe("Mitosis compiler integration", () => {
  it("maps the neutral DesignOS IR into a complete Mitosis component", () => {
    const parsed = componentIRToMitosis(component);
    expect(parsed["@type"]).toBe("@builder.io/mitosis/component");
    expect(parsed.propsTypeRef).toBe("__DesignOS_HelloWorld_Props");
    expect(parsed.types).toEqual(["type __DesignOS_HelloWorld_Props = {\n  title?: string;\n};"]);
    expect(parsed.props.title.optional).toBe(true);
    expect(parsed.children[0].children).toHaveLength(3);
    expect(parsed.children[0].children[1].name).toBe("Show");
    expect(parsed.children[0].children[2].name).toBe("For");
  });

  it("keeps expression-valued named slots as bindings", () => {
    const expressionSlotComponent: ComponentIR = {
      ...component,
      name: "ExpressionSlotFixture",
      root: {
        kind: "component",
        name: "Card",
        slots: { label: [{ kind: "expression", binding: { kind: "expression", code: "props.title" } }] },
      },
    };
    const slot = componentIRToMitosis(expressionSlotComponent).children[0].slots.label[0];

    expect(slot.bindings._text).toMatchObject({ code: "props.title", bindingType: "expression" });
    expect(slot.properties._text).toBeUndefined();
  });

  it("preserves literal named-slot content across targets or reports the Swift limitation", () => {
    const marker = "DESIGNOS_NAMED_SLOT_73A";
    const slotComponent: ComponentIR = {
      ...component,
      name: "NamedSlotFixture",
      root: {
        kind: "element",
        tag: "article",
        children: [{ kind: "component", name: "Badge", slots: { label: [{ kind: "text", value: marker }] } }],
      },
    };
    const compiler = createMitosisCompiler();
    const requiredSyntax: Record<string, string> = {
      angular: 'label="label"',
      marko: "<@label",
      qwik: 'q:slot="label"',
      reactNative: `<Text>{"${marker}"}</Text>`,
      svelte: "svelte:fragment",
      vue: 'v-slot:label=""',
    };

    for (const target of mitosisTargets) {
      const result = compiler.get(target).generate({ target, component: slotComponent, options: { typescript: true, prettier: false } });
      const output = result.files.map((file) => file.contents).join("\n");
      const codes = result.diagnostics.map((diagnostic) => diagnostic.code);
      if (target === "swift") {
        expect(codes, target).toContain("MITOSIS_NAMED_COMPONENT_SLOT_NOT_PRESERVED");
        expect(output, target).not.toContain(marker);
        continue;
      }
      expect(output, target).toContain(marker);
      expect(codes, target).not.toContain("MITOSIS_NAMED_COMPONENT_SLOT_NOT_PRESERVED");
      if (requiredSyntax[target]) expect(output, target).toContain(requiredSyntax[target]);
      if (target === "svelte") expect(output).toMatch(/<svelte:fragment\s+slot="label"/);
    }
  });

  it("preserves named-slot outlet fallback content across targets and reports Swift's unbound outlet", () => {
    const marker = "DESIGNOS_SLOT_FALLBACK_73A";
    const slotOutlet: ComponentIR = {
      ...component,
      name: "SlotOutletFixture",
      root: { kind: "slot", name: "label", fallback: [{ kind: "text", value: marker }] },
    };
    const compiler = createMitosisCompiler();

    for (const target of mitosisTargets) {
      const result = compiler.get(target).generate({ target, component: slotOutlet, options: { typescript: true, prettier: false } });
      const output = result.files.map((file) => file.contents).join("\n");
      const codes = result.diagnostics.map((diagnostic) => diagnostic.code);
      expect(output, target).toContain(marker);
      if (target === "swift") expect(codes, target).toContain("MITOSIS_SLOT_OUTLET_NOT_PRESERVED");
      else expect(codes, target).not.toContain("MITOSIS_SLOT_OUTLET_NOT_PRESERVED");
    }
  });

  it("lowers explicit default slots to ordinary component children for every target", () => {
    const marker = "DESIGNOS_DEFAULT_SLOT_73A";
    const defaultSlotComponent: ComponentIR = {
      ...component,
      name: "DefaultSlotFixture",
      root: {
        kind: "component",
        name: "Badge",
        slots: { default: [{ kind: "text", value: marker }] },
      },
    };
    const compiler = createMitosisCompiler();

    for (const target of mitosisTargets) {
      const result = compiler.get(target).generate({ target, component: defaultSlotComponent, options: { typescript: true, prettier: false } });
      const output = result.files.map((file) => file.contents).join("\n");
      const codes = result.diagnostics.map((diagnostic) => diagnostic.code);
      expect(output, target).toContain(marker);
      expect(codes, target).not.toContain("MITOSIS_NAMED_COMPONENT_SLOT_NOT_PRESERVED");
    }
  });

  it("preserves dynamic loop item expressions across every target", () => {
    const loopComponent: ComponentIR = {
      ...component,
      name: "LoopExpressionFixture",
      props: [{ name: "items", type: "Array<{name: string}>" }],
      root: {
        kind: "loop",
        collection: { kind: "expression", code: "props.items" },
        itemName: "item",
        indexName: "index",
        children: [{ kind: "expression", binding: { kind: "expression", code: "item.name" } }],
      },
    };
    const compiler = createMitosisCompiler();

    for (const target of mitosisTargets) {
      const result = compiler.get(target).generate({ target, component: loopComponent, options: { typescript: true, prettier: false } });
      const output = result.files.map((file) => file.contents).join("\n");
      expect(output, target).toContain("item.name");
    }
  });

  it("diagnoses interactive handlers on the Liquid and Template targets", () => {
    const eventComponent: ComponentIR = {
      ...component,
      name: "EventCapabilityFixture",
      props: [{ name: "onActivate", type: "() => void" }],
      state: [],
      root: {
        kind: "element",
        tag: "button",
        attributes: [{ name: "onClick", binding: { kind: "event", code: "props.onActivate()" } }],
        children: [{ kind: "text", value: "Activate" }],
      },
    };
    const compiler = createMitosisCompiler();
    const eventlessTargets = new Set(["liquid", "template"]);

    for (const target of mitosisTargets) {
      const result = compiler.get(target).generate({ target, component: eventComponent, options: { typescript: true, prettier: false } });
      const codes = result.diagnostics.map((diagnostic) => diagnostic.code);
      if (eventlessTargets.has(target)) expect(codes, target).toContain("MITOSIS_EVENT_HANDLER_NOT_PRESERVED");
      else expect(codes, target).not.toContain("MITOSIS_EVENT_HANDLER_NOT_PRESERVED");
    }
  });

  it("preserves scalar prop defaults on supported targets and diagnoses target gaps", () => {
    const defaultComponent: ComponentIR = {
      ...component,
      name: "DefaultPropFixture",
      props: [{ name: "title", type: "string", defaultValue: "DEFAULT_PROP_61A" }],
      state: [],
      root: { kind: "expression", binding: { kind: "expression", code: "props.title" } },
    };
    const compiler = createMitosisCompiler();

    for (const target of mitosisTargets) {
      const result = compiler.get(target).generate({ target, component: defaultComponent, options: { typescript: true, prettier: false } });
      const output = result.files.map((file) => file.contents).join("\n");
      const codes = result.diagnostics.map((diagnostic) => diagnostic.code);
      if (targetsWithPropDefaults.has(target)) {
        expect(output, target).toContain("DEFAULT_PROP_61A");
        expect(codes, target).not.toContain("MITOSIS_PROP_DEFAULT_NOT_PRESERVED");
      } else {
        expect(codes, target).toContain("MITOSIS_PROP_DEFAULT_NOT_PRESERVED");
      }
    }
  });

  it("preserves conditional alternate content across targets, including Liquid's native else syntax", () => {
    const marker = "DESIGNOS_CONDITIONAL_ELSE_73A";
    const conditionalComponent: ComponentIR = {
      ...component,
      name: "ConditionalElseFixture",
      state: [{ name: "expanded", initialValue: "false" }],
      root: {
        kind: "conditional",
        condition: { kind: "expression", code: "state.expanded" },
        then: [{ kind: "text", value: "expanded-content" }],
        otherwise: [{ kind: "text", value: marker }],
      },
    };
    const compiler = createMitosisCompiler();

    for (const target of mitosisTargets) {
      const result = compiler.get(target).generate({ target, component: conditionalComponent, options: { typescript: true, prettier: false } });
      const output = result.files.map((file) => file.contents).join("\n");
      const codes = result.diagnostics.map((diagnostic) => diagnostic.code);
      if (target === "liquid") {
        expect(output, target).toContain(marker);
        expect(output, target).toContain("{% else %}");
        expect(codes, target).not.toContain("MITOSIS_CONDITIONAL_ELSE_NOT_PRESERVED");
      } else {
        expect(output, target).toContain(marker);
        expect(codes, target).not.toContain("MITOSIS_CONDITIONAL_ELSE_NOT_PRESERVED");
      }
    }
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
        ...(target === "swift" ? [] : ["MITOSIS_PROP_TYPE_NOT_PRESERVED"]),
        ...(targetsWithPropDefaults.has(target) ? [] : ["MITOSIS_PROP_DEFAULT_NOT_PRESERVED"]),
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

  it("warns when typed state is omitted from generated output", () => {
    const result = createMitosisCompiler().get("react").generate({
      target: "react",
      component: { ...component, state: [{ name: "count", type: "number", initialValue: "0" }] },
      options: { prettier: false },
    });

    expect(result.diagnostics.map((diagnostic) => diagnostic.code)).toContain("MITOSIS_STATE_TYPE_NOT_PRESERVED");
    expect(result.diagnostics.find((diagnostic) => diagnostic.code === "MITOSIS_STATE_TYPE_NOT_PRESERVED")?.path).toBe("state.count.type");
  });

  it("emits prop and state types only for verified TypeScript target paths", () => {
    const typedComponent: ComponentIR = {
      ...component,
      name: "TypePreservationFixture",
      props: [
        { name: "title", type: "string", optional: true },
        { name: "variant" },
      ],
      state: [{ name: "total", type: "number", initialValue: "0" }],
    };
    const propTypeRef = componentIRToMitosis(typedComponent).propsTypeRef as string;
    const compiler = createMitosisCompiler();

    expect(componentIRToMitosis(typedComponent).types).toEqual([
      `type ${propTypeRef} = {\n  title?: string;\n  variant: any;\n};`,
    ]);
    expect(componentIRToMitosis(typedComponent).state.total.typeParameter).toBe("number");

    for (const target of mitosisTargets) {
      const result = compiler.get(target).generate({
        target,
        component: typedComponent,
        options: { typescript: true, prettier: false },
      });
      const contents = result.files.map((file) => file.contents).join("\n");
      const diagnosticCodes = result.diagnostics.map((diagnostic) => diagnostic.code);

      if (target === "swift") {
        expect(contents, `${target} native prop signature`).toContain("title: String?");
        expect(diagnosticCodes, `${target} primitive prop type`).not.toContain("MITOSIS_PROP_TYPE_NOT_PRESERVED");
      } else if (targetsWithPropTypes.has(target)) {
        expect(contents, `${target} prop signature`).toMatch(new RegExp(`props\\s*:\\s*${propTypeRef}\\b`));
        expect(diagnosticCodes, `${target} prop type`).not.toContain("MITOSIS_PROP_TYPE_NOT_PRESERVED");
      } else {
        expect(diagnosticCodes, `${target} prop type`).toContain("MITOSIS_PROP_TYPE_NOT_PRESERVED");
      }

      if (targetsWithStateTypes.has(target)) {
        expect(contents, `${target} state type`).toMatch(/useState\s*<\s*number\s*>|total\s*:\s*number/);
        expect(diagnosticCodes, `${target} state type`).not.toContain("MITOSIS_STATE_TYPE_NOT_PRESERVED");
      } else {
        expect(diagnosticCodes, `${target} state type`).toContain("MITOSIS_STATE_TYPE_NOT_PRESERVED");
      }
    }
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
    expect(mitosis.propsTypeRef).toBe("__DesignOS_SemanticFixture_Props");
    expect(mitosis.state.count.typeParameter).toBe("number");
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
    expect(mitosis.children[1].slots.footer[0].properties._text).toBe('"slot-content"');
    expect(mitosis.children[1].slots.footer[0].bindings._text).toBeUndefined();
    expect(mitosis.children[2]).toMatchObject({
      name: "Show",
      bindings: { when: { code: "state.count > 0" } },
      meta: { else: { name: "Fragment", children: [{ properties: { _text: "fallback-content" } }] } },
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
      if (target !== "swift") expect(result.diagnostics.map((item) => item.code), target).toContain("MITOSIS_PROP_TYPE_NOT_PRESERVED");
    expect(result.diagnostics.map((item) => item.code), target).toContain("MITOSIS_STATE_TYPE_NOT_PRESERVED");
    const repeated = compiler.get(target).generate({ target, component: semanticComponent, options: { prettier: false } });
    expect(repeated.files, target).toEqual(result.files);
  }
});

it("preserves static fragment hrefs in React Native output without parsing them as private names", () => {
  const fragmentLink: ComponentIR = {
    version: "0.1",
    name: "AnchorFixture",
    imports: [],
    props: [],
    state: [],
    root: {
      kind: "element",
      tag: "a",
      attributes: [{ name: "href", value: "#top" }],
      children: [{ kind: "text", value: "Jump" }],
    },
  };

  expect(componentIRToMitosis(fragmentLink).children[0].properties.href).toBe("#top");

  const reactNative = createMitosisCompiler().get("reactNative").generate({
    target: "reactNative",
    component: fragmentLink,
    options: { prettier: false },
  });
  expect(reactNative.files[0].contents).toContain('Linking.openURL("#top")');

  const react = createMitosisCompiler().get("react").generate({
    target: "react",
    component: fragmentLink,
    options: { prettier: false },
  });
  expect(react.files[0].contents).toContain('href="#top"');
});
});
