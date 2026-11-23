import { describe, expect, it } from "vitest";
import { generateReact } from "./index";

describe("compiler-react", () => {
  it("generates a React component from ComponentIR", () => {
    const result = generateReact({
      target: "react",
      component: { version: "0.1", name: "Hero", imports: [], props: [{ name: "title", type: "string" }], state: [], root: { kind: "element", tag: "section", children: [{ kind: "expression", binding: { kind: "expression", code: "props.title" } }] } },
      options: {},
    });
    expect(result.files[0]?.contents).toContain("function Hero");
    expect(result.files[0]?.contents).toContain("export default Hero");
    expect(result.files[0]?.contents).toContain("props.title");
  });
});
