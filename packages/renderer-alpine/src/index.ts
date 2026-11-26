import type { DesignDocument, PageDocument } from "@designos/core";
import { mountDomPage, renderDomPage } from "@designos/renderer-dom";
import type { DomRenderOptions } from "@designos/renderer-dom";

export const rendererTarget = { id: "alpine", kind: "runtime" } as const;
export type { DomComponentDefinition, DomComponentMap, DomRenderOptions } from "@designos/renderer-dom";
export interface AlpineRenderOptions extends DomRenderOptions {
  /** Call Alpine.initTree(container) after mounting to activate Alpine directives. */
  initialize?: (container: Element) => void;
}
export const renderAlpinePage = (page: PageDocument, design: DesignDocument, options: DomRenderOptions) => renderDomPage(page, design, options);
export function mountAlpinePage(container: Element, page: PageDocument, design: DesignDocument, options: AlpineRenderOptions): () => void {
  const { initialize, ...domOptions } = options;
  const cleanup = mountDomPage(container, page, design, domOptions);
  initialize?.(container);
  return cleanup;
}
