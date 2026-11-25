import { describe, expect, it } from "vitest";
import { DesignDocumentSchema } from "../schemas/design.schema";
import { validateDesign } from "./validate-design";

describe("DesignDocument", () => {
  it("accepts versioned site design token groups", () => {
    const design = {
      schemaVersion: "1",
      siteId: "site-123",
      revision: "design-7",
      tokens: {
        colors: { background: "#09090b", accent: "#22c55e" },
        typography: { bodyFont: "DM Sans", displayFont: "Space Grotesk" },
        radii: { medium: 8 },
      },
    };

    expect(validateDesign(design)).toEqual({ valid: true, issues: [] });
    expect(DesignDocumentSchema.parse(design)).toEqual(design);
  });

  it("accepts additional framework-neutral token groups", () => {
    expect(validateDesign({
      schemaVersion: "1",
      siteId: "site-123",
      tokens: {
        shadows: { card: "0 4px 12px #0004" },
        spacing: { section: "clamp(2rem, 5vw, 6rem)" },
      },
    }).valid).toBe(true);
  });

  it("rejects missing identity and malformed token values", () => {
    const result = validateDesign({
      schemaVersion: "1",
      siteId: "",
      tokens: { colors: { accent: { nested: true } } },
    });

    expect(result.valid).toBe(false);
    expect(result.issues.map((issue) => issue.path)).toEqual(["siteId", "tokens.colors.accent"]);
  });

  it("rejects unsupported schema versions", () => {
    const result = validateDesign({
      schemaVersion: "2",
      siteId: "site-123",
      tokens: {},
    });

    expect(result.valid).toBe(false);
    expect(result.issues[0]?.path).toBe("schemaVersion");
  });
});
