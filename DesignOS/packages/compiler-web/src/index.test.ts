import { describe, expect, it } from "vitest";
import { generateWeb } from "./index";

describe("compiler-web", () => {
  it("generates HTML output", () => {
    const result = generateWeb({ target: "html", options: {}, component: { version: "0.1", name: "Hero", imports: [], props: [], state: [], root: { kind: "element", tag: "section", children: [{ kind: "text", value: "Hello" }] } } });
    expect(result.files[0]?.path).toBe("Hero.html");
    expect(result.files[0]?.contents).toContain("Hello");
  });
});
