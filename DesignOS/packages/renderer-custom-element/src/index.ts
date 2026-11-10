import { createRenderer as createSharedRenderer } from "@designos/renderer-core";
import type { RendererAdapter, RendererOptions } from "@designos/renderer-core";

/** Compiler target paired with this renderer adapter package. */
export const rendererTarget = { id: "customElement", kind: "runtime" } as const;
export type { RendererAdapter, RendererOptions, RenderNodeView, NodeComposition } from "@designos/renderer-core";
export { renderPageDocument, resolveNodeComposition } from "@designos/renderer-core";

/**
 * Create a PageDocument renderer using a host-owned customElement runtime or artifact adapter.
 * No framework or compiler dependency is loaded by this package.
 */
export function createRenderer<T>(adapter: RendererAdapter<T>, options: RendererOptions = {}) {
  return createSharedRenderer(adapter, options);
}
