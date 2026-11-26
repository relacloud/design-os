import { describe, expect, it } from "vitest";
import type { Component } from "solid-js";
import { renderToString } from "solid-js/web";
import type { PageDocument, PageNode } from "@designos/core";
import { Render, renderSolidPage, rendererTarget } from "./index";

const node = (id: string, type: string, props: Record<string, unknown> = {}): PageNode => ({ id, type, props, children: [] });
const page: PageDocument = {
  version: "1.1.0", meta: {},
  root: { ...node("root", "Layout", { title: "Solid" }), children: [node("body", "Label", { text: "Body" })], slots: { header: [node("header", "Label", { text: "Header" })] } },
};
const Layout: Component<any> = (props) => [props.title, ...props.slots.header, ...props.children];
const Label: Component<{ text: string }> = (props) => props.text;
const components = { Layout, Label };

const design = { schemaVersion: "1" as const, siteId: "test-site", tokens: {} };
describe("renderer-solid", () => {
  it("declares the Solid runtime target", () => {
    expect(rendererTarget).toEqual({ id: "solid", kind: "runtime" });
  });
  it("renders registered Solid components, named slots, and children", () => {
    const html = renderToString(() => renderSolidPage(page, design, components));
    expect(html).toContain("Solid");
    expect(html).toContain("Header");
    expect(html).toContain("Body");
  });
  it("exports a Solid component entry point", () => {
    expect(renderToString(() => Render({ page, design, components }))).toContain("Solid");
  });
});
