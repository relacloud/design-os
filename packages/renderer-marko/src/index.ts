import { createRenderer as createSharedRenderer, renderPageDocument } from "@designos/renderer-core";
import type { RendererAdapter, RendererOptions, RenderNodeView } from "@designos/renderer-core";
type DesignDocument = RenderNodeView<never>["design"];
type PageDocument = Parameters<typeof renderPageDocument>[0];

/** Compiler target paired with this renderer adapter package. */
export const rendererTarget = { id: "marko", kind: "runtime" } as const;
export type { RendererAdapter, RendererOptions, RenderNodeView, NodeComposition } from "@designos/renderer-core";
export { renderPageDocument, resolveNodeComposition } from "@designos/renderer-core";

/** Values handed to the host's component factory after shared traversal. */
export interface MarkoComponentInput<T> {
  props: Record<string, unknown>;
  /** Default/unnamed children; absent when renderer-core projects legacy children to a named slot. */
  children: T[];
  /** Named slot content, including any legacy projection decided by renderer-core. */
  slots: Record<string, T[]>;
  nodeId: string;
  parentId?: string;
  slotName?: string;
  design: DesignDocument;
}

/** Host runtime bridge; component lookup and actual Marko input conventions remain host-owned. */
export interface MarkoHostRuntime<Component, Output> {
  resolveComponent(type: string): Component | undefined;
  createElement(component: Component, input: MarkoComponentInput<Output>): Output;
  /** Optional policy for an unresolved type. Throwing is the default missing-component behavior. */
  onMissingComponent?(type: string, input: MarkoComponentInput<Output>): Output;
}

/** Create a renderer backed by an injected Marko/host runtime; no Marko dependency is loaded. */
export function createMarkoRenderer<Component, Output>(
  host: MarkoHostRuntime<Component, Output>,
  options: RendererOptions = {},
): (page: PageDocument, design: DesignDocument) => Output {
  const adapter: RendererAdapter<Output> = {
    renderNode(view: RenderNodeView<Output>): Output {
      const input: MarkoComponentInput<Output> = {
        props: view.props,
        children: view.children,
        slots: view.slots,
        nodeId: view.node.id,
        parentId: view.parentId,
        slotName: view.slotName,
        design: view.design,
      };
      const component = host.resolveComponent(view.node.type);
      if (component === undefined) {
        if (host.onMissingComponent) return host.onMissingComponent(view.node.type, input);
        throw new Error(`Marko renderer: no component registered for PageNode type "${view.node.type}"`);
      }
      return host.createElement(component, input);
    },
  };
  return createSharedRenderer(adapter, options);
}
