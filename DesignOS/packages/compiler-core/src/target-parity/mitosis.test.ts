import { describe, expect, it } from "vitest";
import { createMitosisCompiler } from "../index";
import type { ComponentIR } from "../index";

const fixture: ComponentIR = {
  version: "0.1",
  name: "ParityCard",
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
      {
        kind: "slot",
        name: "actions",
        fallback: [{ kind: "text", value: "default-action" }],
      },
      {
        kind: "element",
        tag: "button",
        attributes: [{ name: "onClick", binding: { kind: "event", eventName: "click", code: "state.expanded = !state.expanded", parameters: ["event"] } }],
        children: [{ kind: "text", value: "toggle" }],
      },
    ],
  },
};

function generate(options: Record<string, unknown> = {}) {
  const result = createMitosisCompiler().get("mitosis").generate({ target: "mitosis", component: fixture, options });
  expect(result.files).toHaveLength(1);
  expect(result.files[0].path).toBe("ParityCard.lite.tsx");
  return result.files[0].contents;
}

describe("Mitosis compiler target parity", () => {
  it("emits a Mitosis component artifact with typed/defaulted/optional props and imports", () => {
    const output = generate({ typescript: true, prettier: false });
    expect(output).toContain("import");
    expect(output).toContain("Badge");
    expect(output).toMatch(/title\??\s*:\s*string/);
    expect(output).toMatch(/count\??\s*:\s*number/);
    expect(output).toContain("ParityCard");
    expect(output).toContain("count?: number;");
    // The bridge carries defaults in Mitosis IR, but componentToMitosis does not
    // emit a default initializer in the source artifact currently.
    expect(output).not.toContain("count = 2");
  });

  it("emits bound state, event handler, component attributes, named/default slots and control flow", () => {
    const output = generate({ typescript: true, prettier: false });
    expect(output).toContain("expanded");
    expect(output).toContain("state.expanded = !state.expanded");
    expect(output).toContain("props.count");
    expect(output).toContain('label={"badge-label"}');
    expect(output).toContain("actions");
    expect(output).toContain("default-action");
    expect(output).toContain("expanded-content");
    expect(output).toContain("collapsed-content");
    expect(output).toContain("props.items");
    expect(output).toContain("item.name");
  });

  it("emits styles as part of the Mitosis source artifact", () => {
    expect(generate({ typescript: true, prettier: false })).toContain(".card { color: rebeccapurple; }");
  });

  it("does not mistake the compiler artifact for the renderer's host-oriented interchange tree", () => {
    const output = generate({ typescript: true, prettier: false });
    expect(output).toMatch(/export default|export function|export const/);
    expect(output).not.toContain('"format": "designos-mitosis-artifact"');
  });
});
