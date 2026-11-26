import { describe, expect, it } from "vitest";
import type { PageDocument, PageNode } from "@designos/core";
import { renderHtmlPage, rendererTarget } from "./index";

const node = (id: string, type: string, props: Record<string, unknown> = {}): PageNode => ({ id, type, props, children: [] });
const page: PageDocument = {
  version: "1.1.0", meta: {},
  root: {
    ...node("root", "Panel", { title: 'A < "B"', href: "javascript:alert(1)", onClick: "unsafe", "aria-hidden": true, disabled: false }),
    slots: { header: [node("heading", "Text", { text: "Header & <title>" })] },
  },
};

const design = { schemaVersion: "1" as const, siteId: "test-site", tokens: {} };
describe("renderer-html", () => {
  it("declares the HTML artifact target", () => {
    expect(rendererTarget).toEqual({ id: "html", kind: "artifact" });
  });
  it("serializes escaped content, named slots, and safe attributes", () => {
    const html = renderHtmlPage(page, design, { components: { Panel: "main", Text: { tag: "h1", textProp: "text" } } });
    expect(html).toContain('<main title="A &lt; &quot;B&quot;" aria-hidden="true">');
    expect(html).toContain('<h1 slot="header">Header &amp; &lt;title&gt;</h1>');
    expect(html).not.toContain("onClick");
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("disabled=");
  });
  it("emits an explicit fallback tag for unmapped component types", () => {
    const html = renderHtmlPage({ version: "1.1.0", meta: {}, root: node("unknown", "NotRegistered") }, design, { components: {} });
    expect(html).toBe('<div data-designos-missing="NotRegistered"></div>');
  });
});
