import { describe, expect, it } from "vitest";
import { rendererTarget } from "./index";

describe("renderer-react-native", () => {
  it("declares the matching compiler target and adapter kind", () => {
    expect(rendererTarget).toEqual({ id: "reactNative", kind: "runtime" });
  });
});
