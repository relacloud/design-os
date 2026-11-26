import type { ComponentType, ReactNode } from "react";
import type { ComponentRegistryContract, DesignDocument, PageDocument } from "@designos/core";
import { renderReactPage } from "@designos/renderer-react";
import type { ReactCompatibleRenderOptions } from "@designos/renderer-react";

export const rendererTarget = { id: "reactNative", kind: "runtime" } as const;
export type ReactNativeComponentMap = Record<string, ComponentType<any>>;
export interface ReactNativeRenderProps {
  page: PageDocument;
  design: DesignDocument;
  components: ReactNativeComponentMap;
  registry?: ComponentRegistryContract;
  missingComponent?: ComponentType<any>;
}

/** Render through React Native components supplied by the host application. */
export function renderReactNativePage(page: PageDocument, design: DesignDocument, components: ReactNativeComponentMap, options: ReactCompatibleRenderOptions = {}): ReactNode {
  return renderReactPage(page, design, components, options);
}

export function Render({ page, design, components, registry, missingComponent }: ReactNativeRenderProps): ReactNode {
  return renderReactNativePage(page, design, components, { registry, missingComponent });
}
