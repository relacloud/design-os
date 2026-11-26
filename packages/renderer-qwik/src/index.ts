import { createRenderer as createSharedRenderer } from "@designos/renderer-core";
import type { RenderNodeView, RendererOptions } from "@designos/renderer-core";

/** Compiler target paired with this renderer adapter package. */
export const rendererTarget = { id: "qwik", kind: "runtime" } as const;
export type { RendererAdapter, RendererOptions, RenderNodeView, NodeComposition } from "@designos/renderer-core";
export { renderPageDocument, resolveNodeComposition } from "@designos/renderer-core";

/**
 * A host-supplied Qwik component constructor or wrapper. The renderer deliberately
 * does not import Qwik: the host decides how to construct/render its Qwik components.
 */
export type QwikComponent<P extends Record<string, unknown> = Record<string, unknown>> = (props: P) => unknown;

/** Props supplied to each mapped component by the Qwik host bridge. */
export interface QwikNodeProps extends Record<string, unknown> {
  /** Default/unnamed composition, kept separate from named slots. */
  children: unknown[];
  /** Each named slot maps to its independently rendered node collection. */
  slots: Record<string, unknown[]>;
  /** Stable DesignOS identity, useful to host wrappers and diagnostics. */
  designosId: string;
  design: RenderNodeView<unknown>["design"];
}

export interface QwikRendererOptions extends RendererOptions {
  components: Record<string, QwikComponent>;
  /** Called for unmapped types. If omitted, rendering throws an explicit error. */
  onMissingComponent?: (view: RenderNodeView<unknown>) => unknown;
}

/** Create a host-integrated Qwik renderer while leaving Qwik loading to the application. */
export function createQwikRenderer(options: QwikRendererOptions) {
  return createSharedRenderer<unknown>({
    renderNode(view) {
      const component = options.components[view.node.type];
      if (!component) {
        if (options.onMissingComponent) return options.onMissingComponent(view);
        throw new Error(`No Qwik component mapped for DesignOS node type "${view.node.type}" (id "${view.node.id}")`);
      }
      const props: QwikNodeProps = {
        ...view.props,
        children: view.children,
        slots: view.slots,
        designosId: view.node.id,
        design: view.design,
      };
      return component(props);
    },
  }, options);
}

/** Generic adapter passthrough for consumers that need a custom host bridge. */
export function createRenderer<T>(
  adapter: { renderNode(view: RenderNodeView<T>): T },
  options: RendererOptions = {},
) {
  return createSharedRenderer(adapter, options);
}
