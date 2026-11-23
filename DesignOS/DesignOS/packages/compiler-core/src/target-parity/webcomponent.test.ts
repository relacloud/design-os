import { describe, expect, it } from "vitest";
import { createMitosisCompiler } from "../index";
import type { ComponentIR } from "../index";

const fixture: ComponentIR = {
  version: "0.1",
  name: "WebParityCard",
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
  const result = createMitosisCompiler().get("webcomponent").generate({
    target: "webcomponent",
    component,
    options: { typescript: true, prettier: false },
  });
  expect(result.files).toHaveLength(1);
  expect(result.files[0].path).toBe("WebParityCard.js");
  return { output: result.files[0].contents, diagnostics: result.diagnostics };
}

describe("webcomponent compiler target parity", () => {
  it("emits a custom-element source artifact with imported components and prop declarations/bindings", () => {
    const { output } = generate();
    expect(output).toContain("customElements.define");
    expect(output).toContain("WebParityCard");
    expect(output).toMatch(/import\s+\{\s*Badge\s*\}\s+from\s+[\"']\.\/Badge[\"']/);
    expect(output).toContain("title");
    expect(output).toContain("count");
    expect(output).toContain("title?: string");
    expect(output).toContain("count?: number");
    expect(output).not.toContain("= 2");
    expect(output).toContain('class="card"');
    expect(output).toContain("this.props.title");
    expect(output).toContain("this.props.count");
  });

  it("emits state/event behavior, conditional and repeated template structure, and styles", () => {
    const { output } = generate();
    expect(output).toMatch(/<slot\s+name="actions"\s*>default-action<\/slot>/);
    expect(output).toContain("default-action");
    expect(output).toContain("this.state = { expanded: false");
    expect(output).toContain("el.addEventListener('click', this.onButtonWebParityCard1Click)");
    expect(output).toContain("this.state.expanded = !this.state.expanded");
    expect(output).toContain("expanded-content");
    expect(output).toContain("collapsed-content");
    expect(output).toContain('this.renderLoop(el, array, "item", "index")');
    expect(output).toContain("props.items");
    expect(output).toContain("item.name");
    expect(output).toContain(".card { color: rebeccapurple; }");
    expect(output).toContain("badge-label");
  });

  it("reports type and semantic verification limits rather than implying unsupported parity", () => {
    const { diagnostics } = generate();
    expect(diagnostics).toContainEqual(expect.objectContaining({
      code: "MITOSIS_TARGET_SEMANTICS_UNVERIFIED",
      severity: "warning",
    }));
    expect(diagnostics.map(({ code }) => code)).toContain("MITOSIS_PROP_TYPE_NOT_PRESERVED");
    expect(diagnostics.map(({ code }) => code)).toContain("MITOSIS_STATE_TYPE_NOT_PRESERVED");
    expect(diagnostics.map(({ code }) => code)).not.toContain("MITOSIS_NAMED_COMPONENT_SLOT_NOT_PRESERVED");
  });
});
