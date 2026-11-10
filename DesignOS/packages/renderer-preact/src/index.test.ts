import { describe, expect, it } from "vitest";
import { rendererTarget } from "./index";

describe("renderer-preact", () => {
  it("declares the matching compiler target and adapter kind", () => {
    expect(rendererTarget).toEqual({ id: "preact", kind: "runtime" });
  });
});
