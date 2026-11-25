import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ComponentRegistry } from "@designos/core";
import type { DesignDocument, PageNode } from "@designos/core";
import { RenderNode } from "./RenderNode";

function Host({ slots, children }: { slots?: Record<string, ReactNode>; children?: ReactNode }) {
  return createElement(
    "main",
    null,
    createElement("header", null, slots?.header),
    createElement("section", null, slots?.body),
    createElement("aside", null, children),
  );
}

function Label({ value }: { value: string }) {
  return createElement("span", null, value);
}

function SingleSlotHost({ slots }: { slots?: Record<string, ReactNode> }) {
  return createElement("div", null, slots?.content);
}

const child = (id: string, value: string): PageNode => ({ id, type: "Label", props: { value }, children: [] });

const design: DesignDocument = { schemaVersion: "1", siteId: "site-1", tokens: {} };

describe("RenderNode named slots", () => {
  it("binds each slot independently and still renders legacy children", () => {
    const node: PageNode = {
      id: "host",
      type: "Host",
      props: {},
      children: [child("legacy", "Legacy child")],
      slots: {
        header: [child("heading", "Named header")],
        body: [child("content", "Named body")],
      },
    };
    const html = renderToStaticMarkup(createElement(RenderNode, { node, design, components: { Host, Label } }));
    expect(html).toContain("<header><span>Named header</span></header>");
    expect(html).toContain("<section><span>Named body</span></section>");
    expect(html).toContain("<aside><span>Legacy child</span></aside>");
  });

  it("preserves ordinary rendering when no named slots exist", () => {
    const node: PageNode = { id: "host", type: "Host", props: {}, children: [child("legacy", "Only child")] };
    const html = renderToStaticMarkup(createElement(RenderNode, { node, design, components: { Host, Label } }));
    expect(html).toContain("Only child");
  });

  it("maps legacy children into a single declared slot when registry metadata is available", () => {
    const registry = new ComponentRegistry();
    registry.register({ type: "Host", displayName: "Host", fields: [], slots: [{ name: "content", label: "Content" }] });
    const node: PageNode = { id: "host", type: "Host", props: {}, children: [child("legacy", "Migrated at render")] };
    const html = renderToStaticMarkup(createElement(RenderNode, { node, design, components: { Host: SingleSlotHost, Label }, registry }));
    expect(html).toContain("<div><span>Migrated at render</span></div>");
  });
});
