import { Fragment, h, type ComponentType, type VNode } from "preact";
import type { ComponentRegistryContract, DesignDocument, PageDocument } from "@designos/core";
import { renderPageDocument as traversePageDocument } from "@designos/renderer-core";
import type { RendererOptions } from "@designos/renderer-core";

export const rendererTarget = { id: "preact", kind: "runtime" } as const;
export type PreactComponentMap = Record<string, ComponentType<any>>;
export interface PreactRenderProps {
  page: PageDocument;
  design: DesignDocument;
  components: PreactComponentMap;
  registry?: ComponentRegistryContract;
}

/** Convert a DesignOS PageDocument to native Preact VNodes. */
export function renderPreactPage(page: PageDocument, design: DesignDocument, components: PreactComponentMap, options: RendererOptions = {}): VNode<any> {
  return traversePageDocument(page, design, {
    renderNode(view) {
      const Component = components[view.node.type];
      if (!Component) return h(Fragment, null, ...view.children);
      return h(Component, { ...view.props, design: view.design, slots: view.slots }, ...view.children);
    },
  }, options);
}

export function Render({ page, design, components, registry }: PreactRenderProps): VNode<any> {
  return renderPreactPage(page, design, components, { registry });
}

export { resolveNodeComposition } from "@designos/renderer-core";
export type { RendererAdapter, RendererOptions, RenderNodeView, NodeComposition } from "@designos/renderer-core";
