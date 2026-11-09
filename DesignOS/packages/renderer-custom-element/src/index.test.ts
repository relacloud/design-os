import { describe, expect, it } from "vitest";
import { rendererTarget } from "./index";

describe("renderer-custom-element", () => {
  it("declares the matching compiler target and adapter kind", () => {
    expect(rendererTarget).toEqual({ id: "customElement", kind: "runtime" });
  });
});
