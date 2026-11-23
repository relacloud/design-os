import { describe, expect, it } from "vitest";
import { createMitosisCompiler } from "../index";
import type { ComponentIR } from "../index";

const fixture: ComponentIR = {
  version: "0.1",
  name: "SolidParityCard",
  imports: [{ source: "./Badge", names: ["Badge"] }],
  props: [
    { name: "title", type: "string", optional: true },
    { name: "count", type: "number", defaultValue: 2 },
  ],
  state: [{ name: "expanded", type: "boolean", initialValue: "false" }],
  styles: ".card { color: rebeccapurple; }",
  root: {
    kind: "element",
    tag: "article",
    attributes: [{ name: "class", value: "card" }],
    children: [
      { kind: "expression", binding: { kind: "expression", code: "props.title" } },
      {
        kind: "component",
        name: "Badge",
        attributes: [{ name: "value", binding: { kind: "expression", code: "props.count" } }],
        slots: { label: [{ kind: "text", value: "badge-label" }] },
      },
      {
        kind: "conditional",
        condition: { kind: "expression", code: "state.expanded" },
        then: [{ kind: "text", value: "expanded-content" }],
        otherwise: [{ kind: "text", value: "collapsed-content" }],
      },
      {
        kind: "loop",
        collection: { kind: "expression", code: "props.items" },
        itemName: "item",
        indexName: "index",
        children: [{ kind: "expression", binding: { kind: "expression", code: "item.name" } }],
      },
      { kind: "slot", name: "actions", fallback: [{ kind: "text", value: "default-action" }] },
      {
        kind: "element",
        tag: "button",
        attributes: [{ name: "onClick", binding: { kind: "event", eventName: "click", code: "state.expanded = !state.expanded", parameters: ["event"] } }],
        children: [{ kind: "text", value: "toggle" }],
      },
    ],
  },
};

function generate(component: ComponentIR = fixture) {
  const result = createMitosisCompiler().get("solid").generate({
    target: "solid",
    component,
    options: { typescript: true, prettier: false },
  });
  expect(result.files).toHaveLength(1);
  expect(result.files[0].path).toBe("SolidParityCard.tsx");
  return { output: result.files[0].contents, diagnostics: result.diagnostics };
}

describe("Solid compiler target parity", () => {
  it("emits a Solid TSX module with typed props, defaults, imports, and nested component invocation", () => {
    const { output } = generate();
    expect(output).toMatch(/import\s+\{[^}]*Badge[^}]*\}\s+from ['"]\.\/Badge['"]/);
    expect(output).toMatch(/title\??\s*:\s*string/);
    expect(output).toMatch(/count\??\s*:\s*number/);
    expect(output).toContain("function SolidParityCard(props:");
    // The default is applied only when the caller omits the prop.
    expect(output).toMatch(/count\?:\s*number/);
    expect(output).not.toMatch(/props\s*=\s*\{[^}]*count:\s*2/);
    expect(output).toContain("<article  class=\"card\" >");
    expect(output).toMatch(/<Badge[^>]*value=\{props\.count\s*===\s*undefined\s*\?\s*2\s*:\s*props\.count\}/);
    expect(output).toContain("export default SolidParityCard");
  });

  it("emits Solid state, event, conditional, loop, and style structures", () => {
    const { output } = generate();
    expect(output).toMatch(/createSignal(?:<boolean>)?\(/);
    expect(output).toMatch(/onClick=\{[^}]*setExpanded/);
    expect(output).toContain("<Show");
    expect(output).toContain("expanded-content");
    expect(output).toContain("collapsed-content");
    expect(output).toContain("<For");
    expect(output).toContain("item.name");
    expect(output).toContain(".card { color: rebeccapurple; }");
  });

  it("emits named slot props, default slot fallback, and unverified semantics", () => {
    const { output, diagnostics } = generate();
    expect(output).toContain('label="badge-label"');
    expect(output).toContain("default-action");
    expect(output).toContain("when={props.actions}");
    expect(diagnostics.map(({ code }) => code)).not.toContain("MITOSIS_NAMED_COMPONENT_SLOT_NOT_PRESERVED");
    expect(diagnostics).toContainEqual(expect.objectContaining({
      code: "MITOSIS_TARGET_SEMANTICS_UNVERIFIED",
      severity: "warning",
    }));
  });

  it("reports prop type loss when TypeScript output is disabled", () => {
    const result = createMitosisCompiler().get("solid").generate({
      target: "solid",
      component: fixture,
      options: { typescript: false, prettier: false },
    });
    expect(result.diagnostics).toContainEqual(expect.objectContaining({
      code: "MITOSIS_PROP_TYPE_NOT_PRESERVED",
      path: "props.title.type",
    }));
  });
});
