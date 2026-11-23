import { createComponent, type Component, type JSX } from "solid-js";
import type { ComponentRegistryContract, PageDocument } from "@designos/core";
import { renderPageDocument as traversePageDocument } from "@designos/renderer-core";
import type { RendererOptions } from "@designos/renderer-core";

export const rendererTarget = { id: "solid", kind: "runtime" } as const;
export type SolidComponentMap = Record<string, Component<any>>;
export interface SolidRenderProps {
  data: PageDocument;
  components: SolidComponentMap;
  registry?: ComponentRegistryContract;
}

/** Convert a DesignOS page tree to Solid JSX elements and registered components. */
export function renderSolidPage(data: PageDocument, components: SolidComponentMap, options: RendererOptions = {}): JSX.Element {
  return traversePageDocument<JSX.Element>(data, {
    renderNode(view) {
      const Component = components[view.node.type];
      if (!Component) return view.children;
      return createComponent(Component, { ...view.props, slots: view.slots, children: view.children });
    },
  }, options);
}

export function Render({ data, components, registry }: SolidRenderProps): JSX.Element {
  return renderSolidPage(data, components, { registry });
}

export { resolveNodeComposition } from "@designos/renderer-core";
export type { RendererAdapter, RendererOptions, RenderNodeView, NodeComposition } from "@designos/renderer-core";
