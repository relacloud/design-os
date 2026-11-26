import { describe, expect, it } from "vitest";
import { designStyle, rendererTarget } from "./index";

describe("renderer-react target pairing", () => {
  it("declares the React runtime target", () => {
    expect(rendererTarget).toEqual({ id: "react", kind: "runtime" });
  });

  it("projects the independent design document into standard CSS variables", () => {
    expect((designStyle({ schemaVersion: "1", siteId: "site-1", tokens: { colors: { accent: "#abcdef" } } }) as Record<string, string>)["--color-green"]).toBe("#abcdef");
  });
});
