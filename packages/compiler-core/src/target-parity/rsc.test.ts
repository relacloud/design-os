import { describe, expect, it } from "vitest";
import { createMitosisCompiler } from "../index";
import type { ComponentIR } from "../index";

const fixture: ComponentIR = {
  version: "0.1",
  name: "RscParityCard",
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
  const result = createMitosisCompiler().get("rsc").generate({
    target: "rsc",
    component,
    options: { typescript: true, prettier: false },
  });
  expect(result.files).toHaveLength(1);
  expect(result.files[0].path).toBe("RscParityCard.tsx");
  expect(result.files[0].kind).toBe("component");
  return { output: result.files[0].contents, diagnostics: result.diagnostics };
}

describe("RSC compiler target parity", () => {
  it("emits an executable-component-shaped TSX artifact with imports, typed props, and defaults", () => {
    const { output } = generate();
    expect(output).toContain("import  { Badge } from './Badge';");
    expect(output).toMatch(/title\?: string;/);
    expect(output).toMatch(/count\?: number;/);
    expect(output).toContain("function RscParityCard(props:__DesignOS_RscParityCard_Props)");
    expect(output).toContain("props = {count: 2, ...props}");
    expect(output).toContain("<article className=\"card\">{props.title}");
    expect(output).toContain("<Badge  value={props.count}");
    expect(output).toContain("export default RscParityCard;");
    // The adapter currently emits the RSC module as a client module, so this is not server-only output.
    expect(output.startsWith("'use client';")).toBe(true);
  });

  it("emits state/event, conditional, loop, slot, and style representations with observed limits explicit", () => {
    const { output } = generate();
    expect(output).toContain("const [expanded, setExpanded] = useState<boolean>(() => (false))");
    expect(output).toContain("onClick={(event) => setExpanded(!expanded) }");
    expect(output).toContain("{expanded ? (");
    expect(output).toContain("<>expanded-content</>");
    expect(output).toContain("collapsed-content");
    expect(output).toContain("props.items?.map((item, index) => (");
    expect(output).toContain("{item.name}");
    // Named component slots become component props; default slots become prop-or-fallback expressions.
    expect(output).toContain('label={"badge-label"}');
    expect(output).toContain("props.actions || (\"default-action\")");
    expect(output).toContain("<style jsx>{`.card { color: rebeccapurple; }");
  });

  it("keeps target semantic verification explicitly unverified rather than claiming runtime parity", () => {
    const { diagnostics } = generate();
    expect(diagnostics).toContainEqual(expect.objectContaining({
      code: "MITOSIS_TARGET_SEMANTICS_UNVERIFIED",
      severity: "warning",
      path: "target.rsc",
    }));
  });

  it("preserves types but does not claim an RSC server-only state boundary", () => {
    const component: ComponentIR = {
      ...fixture,
      props: [{ name: "title", type: "string", optional: true }],
      state: [{ name: "expanded", type: "boolean", initialValue: "false" }],
    };
    const { output, diagnostics } = generate(component);
    expect(output).toMatch(/title\?: string;/);
    expect(output).toContain("useState<boolean>");
    expect(output).not.toContain("MITOSIS_STATE_TYPE_NOT_PRESERVED");
    expect(diagnostics.map(({ code }) => code)).toContain("MITOSIS_TARGET_SEMANTICS_UNVERIFIED");
  });
});
