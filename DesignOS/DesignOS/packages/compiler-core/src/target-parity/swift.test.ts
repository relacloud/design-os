import { describe, expect, it } from "vitest";
import { createMitosisCompiler } from "../index";
import type { ComponentIR } from "../index";

const component: ComponentIR = {
  version: "0.1",
  name: "SwiftDefaultCard",
  imports: [],
  props: [{ name: "title", type: "string", defaultValue: "SWIFT_DEFAULT_TITLE" }],
  state: [],
  root: {
    kind: "element",
    tag: "span",
    children: [{ kind: "expression", binding: { kind: "expression", code: "props.title" } }],
  },
};

describe("Swift compiler target parity", () => {
  it("preserves typed scalar defaults and dynamic text inside a text wrapper", () => {
    const result = createMitosisCompiler().get("swift").generate({
      target: "swift",
      component,
      options: { typescript: true, prettier: false },
    });
    const output = result.files.map((file) => file.contents).join("\n");
    const diagnostics = result.diagnostics.map((diagnostic) => diagnostic.code);

    expect(output).toContain('var title: String? = "SWIFT_DEFAULT_TITLE"');
    expect(output).toMatch(/Text\([^\n]*self\.title\s*\?\?\s*"SWIFT_DEFAULT_TITLE"[^\n]*\)/);
    expect(output).not.toContain("Text(\"\")");
    expect(diagnostics).not.toContain("MITOSIS_PROP_TYPE_NOT_PRESERVED");
    expect(diagnostics).not.toContain("MITOSIS_PROP_DEFAULT_NOT_PRESERVED");
  });
});
