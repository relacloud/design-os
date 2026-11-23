import type { PageDocument } from "@designos/core";
import { mountDomPage, renderDomPage } from "@designos/renderer-dom";
import type { DomRenderOptions } from "@designos/renderer-dom";

export const rendererTarget = { id: "stencil", kind: "runtime" } as const;
export type { DomComponentDefinition, DomComponentMap, DomRenderOptions } from "@designos/renderer-dom";
export const renderStencilPage = (data: PageDocument, options: DomRenderOptions) => renderDomPage(data, options);
export const mountStencilPage = (container: Element, data: PageDocument, options: DomRenderOptions) => mountDomPage(container, data, options);
