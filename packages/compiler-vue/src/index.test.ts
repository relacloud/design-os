import { describe, expect, it } from "vitest";
import { generateVue } from "./index";

describe("compiler-vue", () => {
  it("generates a Vue SFC from ComponentIR", () => {
    const result = generateVue({
      target: "vue",
      component: { version: "0.1", name: "Hero", imports: [], props: [{ name: "title", type: "string" }], state: [], root: { kind: "element", tag: "section", children: [{ kind: "expression", binding: { kind: "expression", code: "props.title" } }] } },
      options: {},
    });
    expect(result.files[0]?.contents).toContain("<script>");
    expect(result.files[0]?.contents).toContain("props: { title:");
    expect(result.files[0]?.contents).toContain("{{ title }}");
  });
});
