import { describe, expect, it } from "vitest";
import { rendererTarget } from "./index";

describe("renderer-mitosis", () => {
  it("declares the matching compiler target and adapter kind", () => {
    expect(rendererTarget).toEqual({ id: "mitosis", kind: "artifact" });
  });
});
