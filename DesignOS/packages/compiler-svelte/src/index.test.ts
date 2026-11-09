import { describe, expect, it } from "vitest";
import { generateSvelte } from "./index";

describe("compiler-svelte", () => {
  it("generates a Svelte component", () => {
    const result = generateSvelte({ target: "svelte", options: {}, component: { version: "0.1", name: "Hero", imports: [], props: [], state: [], root: { kind: "element", tag: "section", children: [{ kind: "text", value: "Hello" }] } } });
    expect(result.files[0]?.contents).toContain("<section>Hello</section>");
    expect(result.files[0]?.contents).toContain("Hello");
  });
});
