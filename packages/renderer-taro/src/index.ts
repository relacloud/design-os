import type { ComponentType, ReactNode } from "react";
import type { ComponentRegistryContract, DesignDocument, PageDocument } from "@designos/core";
import { renderReactPage } from "@designos/renderer-react";
import type { ReactCompatibleRenderOptions } from "@designos/renderer-react";

export const rendererTarget = { id: "taro", kind: "runtime" } as const;
export type TaroComponentMap = Record<string, ComponentType<any>>;
export interface TaroRenderProps {
  page: PageDocument;
  design: DesignDocument;
  components: TaroComponentMap;
  registry?: ComponentRegistryContract;
  missingComponent?: ComponentType<any>;
}

/** Render a DesignOS page into React elements for the host's Taro components. */
export function renderTaroPage(page: PageDocument, design: DesignDocument, components: TaroComponentMap, options: ReactCompatibleRenderOptions = {}): ReactNode {
  return renderReactPage(page, design, components, options);
}

export function Render({ page, design, components, registry, missingComponent }: TaroRenderProps): ReactNode {
  return renderTaroPage(page, design, components, { registry, missingComponent });
}
