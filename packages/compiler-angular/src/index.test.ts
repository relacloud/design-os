import { describe, expect, it } from "vitest";
import { generateAngular } from "./index";

describe("compiler-angular", () => {
  it("generates a standalone Angular component", () => {
    const result = generateAngular({ target: "angular", options: {}, component: { version: "0.1", name: "Hero", imports: [], props: [{ name: "title", type: "string" }], state: [], root: { kind: "element", tag: "section", children: [{ kind: "expression", binding: { kind: "expression", code: "props.title" } }] } } });
    expect(result.files[0]?.contents).toContain("@Component");
    expect(result.files[0]?.contents).toContain("@Input()");
  });
});
