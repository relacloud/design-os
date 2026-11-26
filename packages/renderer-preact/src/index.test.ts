import { describe, expect, it } from "vitest";
import { h } from "preact";
import render from "preact-render-to-string";
import type { PageDocument, PageNode } from "@designos/core";
import { Render, renderPreactPage, rendererTarget } from "./index";

const node = (id: string, type: string, props: Record<string, unknown> = {}): PageNode => ({ id, type, props, children: [] });
const page: PageDocument = {
  version: "1.1.0", meta: {},
  root: { ...node("root", "Layout", { title: "Preact" }), children: [node("body", "Label", { text: "Body" })], slots: { header: [node("header", "Label", { text: "Header" })] } },
};
const Layout = ({ title, slots, children }: any) => h("main", null, [h("h1", null, title), slots.header, children]);
const Label = ({ text }: any) => h("b", null, text);
const components = { Layout, Label };

const design = { schemaVersion: "1" as const, siteId: "test-site", tokens: {} };
describe("renderer-preact", () => {
  it("declares the Preact runtime target", () => {
    expect(rendererTarget).toEqual({ id: "preact", kind: "runtime" });
  });
  it("renders registered components, named slots, and children to HTML", () => {
    const html = render(renderPreactPage(page, design, components));
    expect(html).toContain("<h1>Preact</h1>");
    expect(html).toContain("<b>Header</b>");
    expect(html).toContain("<b>Body</b>");
  });
  it("exposes a framework component entry point", () => {
    expect(render(h(Render, { page, design, components }))).toContain("<main>");
  });
});
