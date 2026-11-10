import { describe, expect, it } from "vitest";
import { rendererTarget } from "./index";

describe("renderer-vue", () => {
  it("declares the matching compiler target and adapter kind", () => {
    expect(rendererTarget).toEqual({ id: "vue", kind: "runtime" });
  });
});
