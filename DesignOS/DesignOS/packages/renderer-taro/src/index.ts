import type { ComponentType, ReactNode } from "react";
import type { ComponentRegistryContract, PageDocument } from "@designos/core";
import { renderReactPage } from "@designos/renderer-react";
import type { ReactCompatibleRenderOptions } from "@designos/renderer-react";

export const rendererTarget = { id: "taro", kind: "runtime" } as const;
export type TaroComponentMap = Record<string, ComponentType<any>>;
export interface TaroRenderProps {
  data: PageDocument;
  components: TaroComponentMap;
  registry?: ComponentRegistryContract;
  missingComponent?: ComponentType<any>;
}

/** Render a DesignOS page into React elements for the host's Taro components. */
export function renderTaroPage(data: PageDocument, components: TaroComponentMap, options: ReactCompatibleRenderOptions = {}): ReactNode {
  return renderReactPage(data, components, options);
}

export function Render({ data, components, registry, missingComponent }: TaroRenderProps): ReactNode {
  return renderTaroPage(data, components, { registry, missingComponent });
}
