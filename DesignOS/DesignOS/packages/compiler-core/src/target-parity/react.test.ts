import { describe, expect, it } from "vitest";
import { createMitosisCompiler } from "../index";
import type { ComponentIR } from "../index";

const fixture: ComponentIR = {
  version: "0.1",
  name: "ReactParityCard",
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
  const result = createMitosisCompiler().get("react").generate({
    target: "react",
    component,
    options: { typescript: true, prettier: false },
  });
  expect(result.files).toHaveLength(1);
  expect(result.files[0].path).toBe("ReactParityCard.tsx");
  return { output: result.files[0].contents, diagnostics: result.diagnostics };
}

describe("React compiler target parity", () => {
  it("emits an executable React component module with typed props, defaults, and imports", () => {
    const { output } = generate();
    expect(output).toMatch(/import\s+\{ Badge \} from ['"]\.\/Badge['"]/);
    expect(output).toMatch(/title\??\s*:\s*string/);
    expect(output).toMatch(/count\??\s*:\s*number/);
    expect(output).toContain("function ReactParityCard(props:");
    expect(output).toContain("props = {count: 2, ...props}");
    expect(output).toContain("<article className=\"card\">{props.title}");
    expect(output).toContain("<Badge  value={props.count}");
    expect(output).toContain("export default ReactParityCard");
  });

  it("emits state/event bindings, conditional and loop structure, and CSS", () => {
    const { output } = generate();
    expect(output).toContain("const [expanded, setExpanded] = useState<boolean>(() => (false))");
    expect(output).toContain("onClick={(event) => setExpanded(!expanded) }");
    expect(output).toContain("{expanded ? (");
    expect(output).toContain("expanded-content");
    expect(output).toContain("collapsed-content");
    expect(output).toContain("props.items?.map((item, index) => (");
    expect(output).toContain("{item.name}");
    expect(output).toContain(".card { color: rebeccapurple; }");
  });

  it("makes named/default slot representation and missing semantic coverage explicit", () => {
    const { output, diagnostics } = generate();
    expect(output).toContain('label={"badge-label"}');
    expect(output).toContain("props.actions || (\"default-action\")");
    expect(diagnostics).toContainEqual(expect.objectContaining({
      code: "MITOSIS_TARGET_SEMANTICS_UNVERIFIED",
      severity: "warning",
    }));
  });

  it("does not silently represent a state type omitted by the React output", () => {
    const component: ComponentIR = {
      ...fixture,
      state: [{ name: "expanded", type: "boolean", initialValue: "false" }],
    };
    const { output, diagnostics } = generate(component);
    expect(output).toMatch(/useState\s*<\s*boolean\s*>/);
    expect(diagnostics.map(({ code }) => code)).not.toContain("MITOSIS_STATE_TYPE_NOT_PRESERVED");
  });
});
