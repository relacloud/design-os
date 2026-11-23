import { describe, expect, it } from "vitest";
import { createMitosisCompiler } from "../index";
import type { ComponentIR } from "../index";

const fixture: ComponentIR = {
  version: "0.1",
  name: "VueParityCard",
  imports: [{ source: "./Badge", names: ["Badge"] }],
  props: [
    { name: "title", type: "string", optional: true },
    { name: "count", type: "number", defaultValue: 2 },
    { name: "requiredName", type: "string", optional: false },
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
      { kind: "slot", name: "actions", fallback: [{ kind: "text", value: "Default action" }] },
      {
        kind: "element",
        tag: "button",
        attributes: [{ name: "onClick", binding: { kind: "event", eventName: "click", code: "state.expanded = !state.expanded", parameters: ["event"] } }],
        children: [{ kind: "text", value: "Toggle" }],
      },
      { kind: "conditional", condition: { kind: "expression", code: "state.expanded" }, then: [{ kind: "text", value: "Expanded" }], otherwise: [{ kind: "text", value: "Collapsed" }] },
      { kind: "loop", collection: { kind: "expression", code: "props.items" }, itemName: "item", indexName: "index", children: [{ kind: "expression", binding: { kind: "expression", code: "item.name" } }] },
    ],
  },
};

function generate(component: ComponentIR = fixture) {
  const result = createMitosisCompiler().get("vue").generate({ target: "vue", component, options: { typescript: true, prettier: false } });
  expect(result.files).toHaveLength(1);
  expect(result.files[0].path).toBe("VueParityCard.vue");
  return { output: result.files[0].contents, diagnostics: result.diagnostics };
}

describe("Vue compiler target parity", () => {
  it("emits a Vue SFC module with imports, typed prop declaration, defaults, and template bindings", () => {
    const { output, diagnostics } = generate();
    expect(output).toContain("<template>");
    expect(output).toContain('<script lang="ts">');
    expect(output).toContain('import { defineComponent } from "vue";');
    expect(output).toContain('import { Badge } from "./Badge";');
    expect(output).toContain("type __DesignOS_VueParityCard_Props = {");
    expect(output).toContain("title?: string;");
    expect(output).toContain("count?: number;");
    expect(output).toContain("requiredName: string;");
    expect(output).toContain("count: { default: 2 }");
    expect(output).toContain('<article class="card">');
    expect(output).toMatch(/\{\{\s*title\s*\}\}/);
    expect(output).toContain('<Badge :value="count"');
    expect(output).toContain("export default defineComponent({");
    expect(diagnostics.filter(({ code }) => code === "MITOSIS_PROP_TYPE_NOT_PRESERVED").map(({ path }) => path)).toEqual([
      "props.title.type", "props.count.type", "props.requiredName.type",
    ]);
    // The declaration is disconnected from defineComponent's props option; requiredName is absent there.
    expect(output).toContain("requiredName: string;");
    expect(output).toMatch(/props:\s*\{[\s\S]*?title: \{ default: undefined \},[\s\S]*?count: \{ default: 2 \},[\s\S]*?items: \{ default: undefined \},[\s\S]*?\n\s*\}/);
    expect(output).not.toMatch(/props:\s*\{[^}]*requiredName/);
  });

  it("emits state, click handling, conditionals, loops, and scoped CSS with their actual template structure", () => {
    const { output, diagnostics } = generate();
    expect(output).toContain("return { expanded: false }");
    expect(output).toContain('@click="async (event) => (expanded = !expanded)"');
    expect(output).toContain('<template v-if="expanded"> Expanded </template>');
    expect(output).toContain("Collapsed");
    expect(output).toContain('<template :key="index" v-for="(item, index) in items">');
    expect(output).toContain("{{ item.name }}");
    expect(output).toContain("<style scoped>");
    expect(output).toContain(".card {\n  color: rebeccapurple;\n}");
    expect(diagnostics).toContainEqual(expect.objectContaining({ code: "MITOSIS_STATE_TYPE_NOT_PRESERVED", path: "state.expanded.type" }));
  });

  it("represents consumer slots and includes the conditional alternate branch", () => {
    const { output, diagnostics } = generate();
    expect(output).toContain('<slot name="actions">Default action</slot');
    expect(output).toContain('<template v-slot:label="">Badge label</template>');
    expect(output).toContain('<Badge :value="count"');
    expect(output).toContain('v-if="expanded"');
    expect(output).toContain("Collapsed");
    expect(diagnostics).toContainEqual(expect.objectContaining({
      code: "MITOSIS_TARGET_SEMANTICS_UNVERIFIED",
      severity: "warning",
      path: "target.vue",
    }));
  });
});
