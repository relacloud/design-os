import type { ComponentType, ReactNode } from "react";
import type { ComponentRegistryContract, DesignDocument, PageDocument } from "@designos/core";
import { renderReactPage } from "@designos/renderer-react";
import type { ReactCompatibleRenderOptions } from "@designos/renderer-react";

export const rendererTarget = { id: "rsc", kind: "runtime" } as const;
export type RscComponentMap = Record<string, ComponentType<any>>;
export interface RscRenderProps {
  page: PageDocument;
  design: DesignDocument;
  components: RscComponentMap;
  registry?: ComponentRegistryContract;
  missingComponent?: ComponentType<any>;
}

/** Server-compatible React element projection; it uses no client hooks or browser APIs. */
export function renderRscPage(page: PageDocument, design: DesignDocument, components: RscComponentMap, options: ReactCompatibleRenderOptions = {}): ReactNode {
  return renderReactPage(page, design, components, options);
}

export function Render({ page, design, components, registry, missingComponent }: RscRenderProps): ReactNode {
  return renderRscPage(page, design, components, { registry, missingComponent });
}
