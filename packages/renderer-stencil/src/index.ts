import type { DesignDocument, PageDocument } from "@designos/core";
import { mountDomPage, renderDomPage } from "@designos/renderer-dom";
import type { DomRenderOptions } from "@designos/renderer-dom";

export const rendererTarget = { id: "stencil", kind: "runtime" } as const;
export type { DomComponentDefinition, DomComponentMap, DomRenderOptions } from "@designos/renderer-dom";
export const renderStencilPage = (page: PageDocument, design: DesignDocument, options: DomRenderOptions) => renderDomPage(page, design, options);
export const mountStencilPage = (container: Element, page: PageDocument, design: DesignDocument, options: DomRenderOptions) => mountDomPage(container, page, design, options);
