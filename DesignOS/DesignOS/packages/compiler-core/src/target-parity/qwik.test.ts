import { describe, expect, it } from "vitest";
import { createMitosisCompiler } from "../index";
import type { ComponentIR } from "../index";

const fixture: ComponentIR = {
  version: "0.1",
  name: "QwikCard",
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
        slots: { label: [{ kind: "text", value: "Badge label" }] },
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

function generate() {
  const result = createMitosisCompiler().get("qwik").generate({
    target: "qwik",
    component: fixture,
    options: { typescript: true, prettier: false },
  });
  expect(result.files).toHaveLength(1);
  expect(result.files[0].path).toBe("QwikCard.tsx");
  return { output: result.files[0].contents, diagnostics: result.diagnostics };
}

describe("Qwik compiler target parity", () => {
  it("emits a Qwik framework artifact with declared and defaulted props and nested component imports", () => {
    const { output } = generate();
    expect(output).toMatch(/component\$\s*,[\s\S]*useStore\s*,[\s\S]*from\s+"@builder\.io\/qwik"/);
    expect(output).toMatch(/import\s+\{\s*Badge\s*\}\s+from\s+['"]\.\/Badge['"]/);
    expect(output).toMatch(/title\??\s*:\s*string/);
    expect(output).toMatch(/count\??\s*:\s*number/);
    expect(output).toMatch(/export const QwikCard = component\$\(/);
    // Qwik resolves the default once and uses a local alias in expressions.
    expect(output).not.toContain("count: 2");
    expect(output).toMatch(/const __designosDefault_count = props\.count === undefined \? 2 : props\.count;/);
    expect(output).toContain("<article class=\"card\">");
    expect(output).toContain("<Badge");
    expect(output).toContain("value={__designosDefault_count}");
    expect(output).toContain("export default QwikCard");
  });

  it("emits state/event bindings, conditional/loop expressions and styles as Qwik-target source", () => {
    const { output } = generate();
    expect(output).toContain("expanded");
    expect(output).toContain("state.expanded = !state.expanded");
    expect(output).toContain("onClick$");
    expect(output).toContain("props.items");
    expect(output).toContain("item.name");
    expect(output).toContain("expanded-content");
    expect(output).toContain("default-action");
    expect(output).toContain("useStylesScoped$(STYLES)");
    expect(output).toContain("export const STYLES = `");
    expect(output).toContain("color: rebeccapurple;");
  });

  it("preserves the alternate branch and named/default slot content", () => {
    const { output, diagnostics } = generate();
    expect(output).toContain("collapsed-content");
    expect(output).toContain('<span q:slot="label">Badge label</span>');
    expect(output).toContain('<Slot name="actions">default-action</Slot>');
    expect(diagnostics).toContainEqual(expect.objectContaining({
      code: "MITOSIS_TARGET_SEMANTICS_UNVERIFIED",
      severity: "warning",
    }));
  });
});
