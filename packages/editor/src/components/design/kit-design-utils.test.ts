import { describe, expect, it } from "vitest";
import type { DesignDocument, KitDesignManifest } from "@designos/core";
import { projectKitDesignStyles } from "./kit-design-utils";

const kitId = "@acme/marketing-kit";
const manifest: KitDesignManifest = {
  schemaVersion: "1",
  name: "Marketing Design",
  tokens: [
    {
      id: "accent",
      label: "Accent",
      type: "color",
      default: "#123456",
      cssVariable: "--color-accent",
    },
    {
      id: "bodyFont",
      label: "Body font",
      type: "font-family",
      default: "Sans",
      options: [
        { value: "Sans", label: "Sans" },
        { value: "Serif", label: "Serif" },
      ],
      cssVariable: "--font-body",
    },
    {
      id: "radius",
      label: "Radius",
      type: "number",
      default: 8,
      min: 0,
      max: 24,
      step: 2,
      unit: "px",
      cssVariable: "--radius",
    },
    {
      id: "style",
      label: "Card style",
      type: "select",
      default: "soft",
      options: [
        { value: "soft", label: "Soft" },
        { value: "sharp", label: "Sharp" },
      ],
      cssVariable: "--card-style",
    },
  ],
  presets: [],
};

function makeDesign(values: Record<string, string | number>): DesignDocument {
  return {
    schemaVersion: "1",
    siteId: "site-1",
    tokens: { [kitId]: values },
  };
}

describe("kit design preview styles", () => {
  it("projects valid token-ID values to their declared CSS variables", () => {
    expect(
      projectKitDesignStyles(
        manifest,
        kitId,
        makeDesign({
          accent: "#abcdef",
          bodyFont: "Serif",
          radius: 10,
          style: "sharp",
          unknown: "ignored",
        }),
      ),
    ).toBe(
      ':root {\n  --color-accent: #abcdef;\n  --font-body: "Serif";\n  --radius: 10px;\n  --card-style: sharp;\n}',
    );
  });

  it("resolves defaults and ignores invalid CSS values before projection", () => {
    expect(
      projectKitDesignStyles(
        manifest,
        kitId,
        makeDesign({
          accent: "url(javascript:alert(1))",
          bodyFont: '"; color:red; --injected:',
          radius: 7,
          style: "var(--injected)",
        }),
      ),
    ).toBe(
      ':root {\n  --color-accent: #123456;\n  --font-body: "Sans";\n  --radius: 8px;\n  --card-style: soft;\n}',
    );
  });

  it("omits variables with unsafe manifest bindings", () => {
    const unsafeManifest: KitDesignManifest = {
      ...manifest,
      tokens: [
        {
          id: "accent",
          label: "Accent",
          type: "color",
          default: "#123456",
          cssVariable: "--accent; color:red",
        },
      ],
    };
    expect(projectKitDesignStyles(unsafeManifest, kitId, makeDesign({}))).toBe("");
  });
});
