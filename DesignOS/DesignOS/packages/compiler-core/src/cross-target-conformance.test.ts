import { describe, expect, it } from "vitest";
import { createMitosisCompiler, mitosisTargets } from "./index";
import type { ComponentIR } from "./index";

const fixture: ComponentIR = {
  version: "0.1",
  name: "CrossTargetConformanceFixture",
  imports: [{ source: "./Badge", names: ["Badge"] }],
  props: [
    { name: "title", type: "string", defaultValue: "CROSS_TARGET_DEFAULT_2026" },
    { name: "items", type: "Array<{ name: string }>" },
    { name: "onActivate", type: "() => void" },
  ],
  state: [{ name: "expanded", type: "boolean", initialValue: "false" }],
  styles: ".cross-target-conformance { color: rebeccapurple; }",
  root: {
    kind: "element",
    tag: "section",
    attributes: [
      { name: "class", value: "cross-target-conformance" },
      { name: "data-title", binding: { kind: "expression", code: "props.title" } },
      { name: "onClick", binding: { kind: "event", eventName: "click", code: "props.onActivate()" } },
    ],
    children: [
      { kind: "text", value: "CROSS_TARGET_TEXT_2026" },
      { kind: "expression", binding: { kind: "expression", code: "props.title" } },
      {
        kind: "component",
        name: "Badge",
        slots: { label: [{ kind: "text", value: "CROSS_TARGET_NAMED_SLOT_2026" }] },
      },
      {
        kind: "conditional",
        condition: { kind: "expression", code: "state.expanded" },
        then: [{ kind: "text", value: "CROSS_TARGET_EXPANDED_2026" }],
        otherwise: [{ kind: "text", value: "CROSS_TARGET_COLLAPSED_2026" }],
      },
      {
        kind: "loop",
        collection: { kind: "expression", code: "props.items" },
        itemName: "item",
        indexName: "index",
        children: [{ kind: "expression", binding: { kind: "expression", code: "item.name" } }],
      },
      { kind: "slot", name: "actions", fallback: [{ kind: "text", value: "CROSS_TARGET_SLOT_FALLBACK_2026" }] },
    ],
  },
};

const eventlessTargets = new Set(["liquid", "template"]);
const swiftSlotTarget = "swift";

describe("cross-target compiler conformance", () => {
  it("checks observable generated representations for every registered target", () => {
    const compiler = createMitosisCompiler();

    for (const target of mitosisTargets) {
      const result = compiler.get(target).generate({
        target,
        component: fixture,
        options: { typescript: true, prettier: false },
      });
      const output = result.files.map((file) => file.contents).join("\n");
      const codes = result.diagnostics.map((diagnostic) => diagnostic.code);

      expect(result.files.length, target).toBeGreaterThan(0);
      expect(output.length, target).toBeGreaterThan(0);
      expect(output, target).toContain("CROSS_TARGET_TEXT_2026");
      expect(output, target).toContain("CROSS_TARGET_DEFAULT_2026");
      expect(output, target).toContain("CROSS_TARGET_COLLAPSED_2026");
      expect(output, target).toContain("item.name");
      expect(output, target).toContain("CROSS_TARGET_SLOT_FALLBACK_2026");
      expect(codes, target).toContain("MITOSIS_TARGET_SEMANTICS_UNVERIFIED");

      if (eventlessTargets.has(target)) {
        expect(codes, target).toContain("MITOSIS_EVENT_HANDLER_NOT_PRESERVED");
      } else {
        expect(codes, target).not.toContain("MITOSIS_EVENT_HANDLER_NOT_PRESERVED");
      }

      if (target === swiftSlotTarget) {
        expect(codes, target).toContain("MITOSIS_NAMED_COMPONENT_SLOT_NOT_PRESERVED");
        expect(output, target).not.toContain("CROSS_TARGET_NAMED_SLOT_2026");
      } else {
        expect(codes, target).not.toContain("MITOSIS_NAMED_COMPONENT_SLOT_NOT_PRESERVED");
        expect(output, target).toContain("CROSS_TARGET_NAMED_SLOT_2026");
      }
    }
  });
});
