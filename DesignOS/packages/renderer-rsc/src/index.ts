import type { ComponentType, ReactNode } from "react";
import type { ComponentRegistryContract, PageDocument } from "@designos/core";
import { renderReactPage } from "@designos/renderer-react";
import type { ReactCompatibleRenderOptions } from "@designos/renderer-react";

export const rendererTarget = { id: "rsc", kind: "runtime" } as const;
export type RscComponentMap = Record<string, ComponentType<any>>;
export interface RscRenderProps {
  data: PageDocument;
  components: RscComponentMap;
  registry?: ComponentRegistryContract;
  missingComponent?: ComponentType<any>;
}

/** Server-compatible React element projection; it uses no client hooks or browser APIs. */
export function renderRscPage(data: PageDocument, components: RscComponentMap, options: ReactCompatibleRenderOptions = {}): ReactNode {
  return renderReactPage(data, components, options);
}

export function Render({ data, components, registry, missingComponent }: RscRenderProps): ReactNode {
  return renderRscPage(data, components, { registry, missingComponent });
}
