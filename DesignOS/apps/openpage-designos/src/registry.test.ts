import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { buildDefaultProps, validateNodeProps } from "@designos/core";
import { createOpenPageRegistry } from "./registry";
import { openPageComponents } from "./openpage/components";
import { blockMetadata } from "./openpage/block-metadata";
import { FeaturesBlock } from "./openpage/blocks/features/FeaturesBlock";

describe("OpenPage DesignOS field schemas", () => {
  const registry = createOpenPageRegistry();

  it("keeps renderer registrations and variant options in sync with the block catalog", () => {
    const renderedTypes = Object.keys(openPageComponents).filter((type) => type !== "Page").sort();
    expect(renderedTypes).toEqual(blockMetadata.map((meta) => meta.type).sort());

    for (const meta of blockMetadata) {
      const variantField = registry.getOrThrow(meta.type).fields.find((field) => field.name === "variant");
      expect(variantField?.type).toBe("select");
      if (variantField?.type === "select") {
        expect(variantField.options.map((option) => option.value)).toEqual(meta.variants);
      }
    }
  });

  it("declares recursive item schemas for repeated block content", () => {
    const collectionFields = [
      ["features", "items"],
      ["pricing", "tiers"],
      ["faq", "items"],
      ["team", "members"],
      ["stats", "items"],
      ["testimonials", "items"],
      ["footer", "columns"],
      ["gallery", "images"],
      ["image", "images"],
    ] as const;

    for (const [componentType, fieldName] of collectionFields) {
      const field = registry.getOrThrow(componentType).fields.find((candidate) => candidate.name === fieldName);
      expect(field?.type, `${componentType}.${fieldName} should be an array`).toBe("array");
      if (field?.type !== "array") continue;
      expect(field.item.type, `${componentType}.${fieldName} should declare an item schema`).toBe("object");
      if (field.item.type === "object") expect(field.item.fields.length).toBeGreaterThan(0);
    }

    const tierFeatures = registry.getOrThrow("pricing").fields
      .find((field) => field.name === "tiers");
    expect(tierFeatures?.type).toBe("array");
    if (tierFeatures?.type === "array" && tierFeatures.item.type === "object") {
      expect(tierFeatures.item.fields.find((field) => field.name === "features")?.type).toBe("array");
    }
  });

  it("builds valid, populated defaults for all registered OpenPage blocks", () => {
    for (const manifest of registry.getAll()) {
      const props = buildDefaultProps(manifest);
      const restored = JSON.parse(JSON.stringify(props)) as Record<string, unknown>;
      const issues = validateNodeProps(manifest, restored, `node.${manifest.type}`);
      expect(issues, `${manifest.type} defaults should survive JSON round trips`).toEqual([]);
    }

    expect((buildDefaultProps(registry.getOrThrow("pricing")).tiers as unknown[]).length).toBeGreaterThan(0);
    expect((buildDefaultProps(registry.getOrThrow("testimonials")).items as unknown[]).length).toBeGreaterThan(0);
  });

  it("renders every generated block with its manifest defaults", () => {
    for (const manifest of registry.getAll()) {
      if (manifest.type === "Page") continue;
      const component = openPageComponents[manifest.type];
      expect(component, `${manifest.type} should have a generated React component`).toBeDefined();
      const html = renderToStaticMarkup(createElement(component, buildDefaultProps(manifest)));
      expect(html, `${manifest.type} should render its editor wrapper`).toContain('data-openpage-block-wrapper="true"');
    }
  });

  it("round-trips edited nested feature data through validation and runtime rendering", () => {
    const manifest = registry.getOrThrow("features");
    const restored = JSON.parse(JSON.stringify(buildDefaultProps(manifest))) as Record<string, unknown>;
    const items = restored.items as Array<Record<string, unknown>>;
    items[0].title = "Restored feature";
    items[0].description = "Nested edits survive JSON persistence";

    expect(validateNodeProps(manifest, restored, "node.features")).toEqual([]);
    const block = { id: "features-1", type: "features" as const, variant: "grid", props: restored };
    const grid = renderToStaticMarkup(createElement(FeaturesBlock, { block }));
    const list = renderToStaticMarkup(createElement(FeaturesBlock, { block: { ...block, variant: "list" } }));
    expect(grid).toContain("Restored feature");
    expect(grid).toContain("Nested edits survive JSON persistence");
    expect(grid).not.toBe(list);
  });

  it("keeps string-list controls as arrays of editable text values", () => {
    const links = registry.getOrThrow("navbar").fields.find((field) => field.name === "links");
    expect(links?.type).toBe("array");
    if (links?.type === "array") {
      expect(links.item.type).toBe("text");
      expect(links.defaultItem).toBe("");
    }
  });

  it("renders the Banner source generated from its TSX and manifest in the editor preview map", () => {
    const banner = openPageComponents.banner;
    const html = renderToStaticMarkup(createElement(banner, {
      variant: "bar",
      text: "Source generated",
      linkText: "Read more",
      linkUrl: "/docs",
    }));

    expect(html).toContain('data-openpage-block-wrapper="true"');
    expect(html).toContain("scroll-revealed");
    expect(html).toContain("Source generated");
    expect(html).toContain('href="/docs"');
    expect(html).toContain("Read more");
    expect(html).toContain("@lg:px-9");
  });

  it("renders source-generated CTA and Divider variants in the editor preview map", () => {
    const cta = openPageComponents.cta;
    const simpleCta = renderToStaticMarkup(createElement(cta, {
      variant: "simple",
      headline: "Simple call to action",
      subheadline: "Supporting copy",
      buttonText: "Start now",
    }));
    const splitCta = renderToStaticMarkup(createElement(cta, {
      variant: "split",
      headline: "Split call to action",
      buttonText: "Contact us",
    }));

    expect(simpleCta).toContain('data-openpage-block-wrapper="true"');
    expect(simpleCta).toContain("text-center");
    expect(simpleCta).toContain("Simple call to action");
    expect(simpleCta).toContain("Supporting copy");
    expect(simpleCta).toContain('aria-hidden="true"');
    expect(splitCta).toContain("reveal-scale");
    expect(splitCta).toContain("bg-bg-2");
    expect(splitCta).toContain("Split call to action");

    const divider = openPageComponents.divider;
    const line = renderToStaticMarkup(createElement(divider, { variant: "line", height: 80, width: "narrow" }));
    const space = renderToStaticMarkup(createElement(divider, { variant: "space", height: 80 }));
    const dots = renderToStaticMarkup(createElement(divider, { variant: "dots", height: 80 }));

    expect(line).toContain('data-openpage-block-wrapper="true"');
    expect(line).toContain("max-w-32");
    expect(line).toContain("border-t");
    expect(space).toContain("height:80px");
    expect(dots).toContain("min-height:80px");
    expect((dots.match(/bg-text-3/g) ?? []).length).toBe(3);
  });
});
