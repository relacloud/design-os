import { describe, expect, it } from "vitest";
import type { ComponentIR } from "../index";
import { createMitosisCompiler } from "../index";

const fixture: ComponentIR = {
  version: "0.1",
  name: "TaroCard",
  imports: [{ source: "./Badge", names: ["Badge"] }],
  props: [
    { name: "title", type: "string", optional: true, defaultValue: "Welcome" },
    { name: "count", type: "number" },
    { name: "items", type: "Item[]" },
  ],
  state: [{ name: "expanded", type: "boolean", initialValue: "false" }],
  styles: ".card { color: rebeccapurple; }",
  root: {
    kind: "element",
    tag: "section",
    attributes: [{ name: "className", value: "card" }],
    children: [
      { kind: "element", tag: "h2", children: [{ kind: "expression", binding: { kind: "expression", code: "props.title" } }] },
      {
        kind: "component",
        name: "Badge",
        attributes: [{ name: "value", binding: { kind: "expression", code: "props.count" } }],
        slots: { label: [{ kind: "text", value: "Named badge label" }] },
      },
      { kind: "slot", name: "actions", fallback: [{ kind: "text", value: "Fallback action" }] },
      {
        kind: "element",
        tag: "button",
        attributes: [{ name: "onClick", binding: { kind: "event", eventName: "click", code: "state.expanded = !state.expanded", parameters: ["event"] } }],
        children: [{ kind: "text", value: "Toggle" }],
      },
      { kind: "conditional", condition: { kind: "expression", code: "state.expanded" }, then: [{ kind: "text", value: "Expanded content" }], otherwise: [{ kind: "text", value: "Collapsed content" }] },
      { kind: "loop", collection: { kind: "expression", code: "props.items" }, itemName: "item", indexName: "index", children: [{ kind: "expression", binding: { kind: "expression", code: "item.name" } }] },
    ],
  },
};

function generate() {
  const result = createMitosisCompiler().get("taro").generate({
    target: "taro",
    component: fixture,
    options: { typescript: true, prettier: false },
  });
  expect(result.files).toHaveLength(1);
  expect(result.files[0].path).toBe("TaroCard.tsx");
  return { output: result.files[0].contents, diagnostics: result.diagnostics };
}

describe("Taro compiler target parity", () => {
  it("emits a Taro-target TSX artifact with typed props, imports, and host components", () => {
    const { output } = generate();
    expect(output).toMatch(/import\s+\{\s*Badge\s*\}\s+from\s+["']\.\/Badge["']/);
    expect(output).toMatch(/import\s+\{[^}]*View[^}]*Text[^}]*\}\s+from\s+["']@tarojs\/components["']/);
    expect(output).toMatch(/type\s+__DesignOS_TaroCard_Props\s*=\s*\{/);
    expect(output).toMatch(/title\??\s*:\s*string/);
    expect(output).toMatch(/count\??\s*:\s*number/);
    expect(output).toMatch(/items\??\s*:\s*Item\[\]/);
    expect(output).toMatch(/props\s*:\s*__DesignOS_TaroCard_Props/);
    expect(output).toMatch(/export\s+default\s+TaroCard/);
    expect(output).toContain("<Badge");
    expect(output).toContain("value={props.count}");
    expect(output).toContain("Welcome");
  });

  it("emits state and event bindings plus Taro host syntax for branches and iteration", () => {
    const { output } = generate();
    expect(output).toContain("expanded");
    expect(output).toMatch(/useState<boolean>\(\(\) => \(false\)\)/);
    expect(output).toMatch(/onClick=\{\(event\) => setExpanded\(!expanded\)\s+\}/);
    expect(output).toContain("Expanded content");
    expect(output).toContain("Collapsed content");
    expect(output).toContain("props.items");
    expect(output).toContain("item.name");
    expect(output).toMatch(/\.map\(\(item, index\) =>/);
    expect(output).toContain("<View");
    expect(output).toMatch(/\{ View, Text, Button \} from '@tarojs\/components'/);
  });

  it("asserts slot and style representation boundaries and retains the unverified diagnostic", () => {
    const { output, diagnostics } = generate();
    expect(output).toContain('label={"Named badge label"}');
    expect(output).toContain("Fallback action");
    expect(output).toContain("props.actions || (\"Fallback action\")");
    // Taro emits component CSS but its host transform removes the matching
    // className, so the emitted stylesheet selector is disconnected.
    expect(output).toContain("<style jsx>{`.card { color: rebeccapurple; }");
    expect(output).not.toContain("className=\"card\"");
    expect(diagnostics).toContainEqual(expect.objectContaining({
      code: "MITOSIS_TARGET_SEMANTICS_UNVERIFIED",
      severity: "warning",
      path: "target.taro",
    }));
  });
});
