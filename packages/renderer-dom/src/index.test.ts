// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import type { PageDocument, PageNode } from "@designos/core";
import { mountDomPage, renderDomPage } from "./index";

const node = (id: string, type: string, props: Record<string, unknown> = {}): PageNode => ({ id, type, props, children: [] });
const page: PageDocument = {
  version: "1.1.0", meta: {},
  root: { ...node("root", "Shell", { title: "DOM" }), children: [node("body", "Label", { text: "Body" })], slots: { header: [node("head", "Label", { text: "Header" })] } },
};

const design = { schemaVersion: "1" as const, siteId: "test-site", tokens: {} };
describe("renderer-dom", () => {
  it("renders mapped tags, text content, props, default children, and named slots", () => {
    const fragment = renderDomPage(page, design, { components: { Shell: "x-shell", Label: { tag: "x-label", textProp: "text" } } });
    const wrapper = document.createElement("div");
    wrapper.appendChild(fragment);
    const shell = wrapper.querySelector("x-shell");
    expect(shell?.getAttribute("title")).toBe("DOM");
    expect(shell?.querySelector('x-label[slot="header"]')?.textContent).toBe("Header");
    expect(shell?.querySelector("x-label:not([slot])")?.textContent).toBe("Body");
  });

  it("filters inline event handlers and dangerous URLs", () => {
    const unsafe: PageDocument = { version: "1.1.0", meta: {}, root: node("a", "Link", { href: "javascript:alert(1)", onClick: "alert(1)" }) };
    const fragment = renderDomPage(unsafe, design, { components: { Link: "a" } });
    const anchor = fragment.firstChild as Element;
    expect(anchor.hasAttribute("href")).toBe(false);
    expect(anchor.hasAttribute("onClick")).toBe(false);
  });

  it("mounts and cleans up only the page root it created", () => {
    const container = document.createElement("main");
    container.innerHTML = "<i id='keep'></i>";
    const cleanup = mountDomPage(container, { version: "1.1.0", meta: {}, root: node("missing", "Unknown") }, design, { components: {} });
    expect(container.querySelector('[data-designos-missing="Unknown"]')).not.toBeNull();
    expect(container.querySelector("#keep")).toBeNull();
    cleanup();
    expect(container.children).toHaveLength(0);
  });
});
