import { describe, expect, it } from "vitest";
import { rendererTarget } from "./index";

describe("renderer-marko", () => {
  it("declares the matching compiler target and adapter kind", () => {
    expect(rendererTarget).toEqual({ id: "marko", kind: "runtime" });
  });
});
