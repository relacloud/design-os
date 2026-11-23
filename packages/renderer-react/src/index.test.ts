import { describe, expect, it } from "vitest";
import { rendererTarget } from "./index";

describe("renderer-react target pairing", () => {
  it("declares the React runtime target", () => {
    expect(rendererTarget).toEqual({ id: "react", kind: "runtime" });
  });
});
