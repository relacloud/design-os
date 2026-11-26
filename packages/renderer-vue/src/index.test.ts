import { describe, expect, it } from "vitest";
import { createSSRApp, defineComponent, h } from "vue";
import { renderToString } from "@vue/server-renderer";
import type { DesignDocument, PageDocument, PageNode } from "@designos/core";
import { Render, designStyle, renderVuePage, rendererTarget } from "./index";

const node = (id: string, type: string, props: Record<string, unknown> = {}): PageNode => ({
  id, type, props, children: [],
});
const document = (root: PageNode): PageDocument => ({ version: "1.1.0", meta: {}, root });

const Layout = defineComponent({
  props: { title: { type: String, required: true } },
  setup(props, { slots }) {
    return () => h("main", [h("h1", props.title), slots.header?.(), slots.body?.()]);
  },
});
const Label = defineComponent({
  props: { text: { type: String, required: true } },
  setup(props) { return () => h("b", props.text); },
});

const components = { Layout, Label };
const design: DesignDocument = { schemaVersion: "1", siteId: "site-1", tokens: {} };
const page = document({
  ...node("root", "Layout", { title: "Vue page" }),
  slots: {
    header: [node("header-label", "Label", { text: "Header" })],
    body: [node("body-label", "Label", { text: "Body" })],
  },
});

describe("renderer-vue", () => {
  it("declares the Vue runtime target", () => {
    expect(rendererTarget).toEqual({ id: "vue", kind: "runtime" });
  });

  it("projects the independent design document into standard CSS variables", () => {
    expect((designStyle({ schemaVersion: "1", siteId: "site-1", tokens: { colors: { accent: "#abcdef" } } }) as Record<string, string>)["--color-green"]).toBe("#abcdef");
  });

  it("renders registered components and named slots to HTML", async () => {
    const html = await renderToString(createSSRApp(Render, { page, design, components }));
    expect(html).toContain("<h1>Vue page</h1>");
    expect(html).toContain("<b>Header</b>");
    expect(html).toContain("<b>Body</b>");
  });

  it("renders a visible fallback for an unregistered component", async () => {
    const vnode = renderVuePage(document(node("missing", "Unknown")), design, {});
    const html = await renderToString(createSSRApp({ render: () => vnode }));
    expect(html).toContain('data-designos-missing="Unknown"');
  });
});
