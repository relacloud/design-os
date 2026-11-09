import { describe, expect, it } from "vitest";
import { generateSolid } from "./index";

describe("compiler-solid", () => {
  it("generates a Solid TSX component", () => {
    const result = generateSolid({ target: "solid", options: {}, component: { version: "0.1", name: "Hero", imports: [], props: [], state: [], root: { kind: "element", tag: "section", children: [{ kind: "text", value: "Hello" }] } } });
    expect(result.files[0]?.contents).toContain("function Hero");
    expect(result.files[0]?.contents).toContain("export default Hero");
    expect(result.files[0]?.contents).toContain("Hello");
  });
});
