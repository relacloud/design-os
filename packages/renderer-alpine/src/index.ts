import type { PageDocument } from "@designos/core";
import { mountDomPage, renderDomPage } from "@designos/renderer-dom";
import type { DomRenderOptions } from "@designos/renderer-dom";

export const rendererTarget = { id: "alpine", kind: "runtime" } as const;
export type { DomComponentDefinition, DomComponentMap, DomRenderOptions } from "@designos/renderer-dom";
export interface AlpineRenderOptions extends DomRenderOptions {
  /** Call Alpine.initTree(container) after mounting to activate Alpine directives. */
  initialize?: (container: Element) => void;
}
export const renderAlpinePage = (data: PageDocument, options: DomRenderOptions) => renderDomPage(data, options);
export function mountAlpinePage(container: Element, data: PageDocument, options: AlpineRenderOptions): () => void {
  const { initialize, ...domOptions } = options;
  const cleanup = mountDomPage(container, data, domOptions);
  initialize?.(container);
  return cleanup;
}
