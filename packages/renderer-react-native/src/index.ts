import type { ComponentType, ReactNode } from "react";
import type { ComponentRegistryContract, PageDocument } from "@designos/core";
import { renderReactPage } from "@designos/renderer-react";
import type { ReactCompatibleRenderOptions } from "@designos/renderer-react";

export const rendererTarget = { id: "reactNative", kind: "runtime" } as const;
export type ReactNativeComponentMap = Record<string, ComponentType<any>>;
export interface ReactNativeRenderProps {
  data: PageDocument;
  components: ReactNativeComponentMap;
  registry?: ComponentRegistryContract;
  missingComponent?: ComponentType<any>;
}

/** Render through React Native components supplied by the host application. */
export function renderReactNativePage(data: PageDocument, components: ReactNativeComponentMap, options: ReactCompatibleRenderOptions = {}): ReactNode {
  return renderReactPage(data, components, options);
}

export function Render({ data, components, registry, missingComponent }: ReactNativeRenderProps): ReactNode {
  return renderReactNativePage(data, components, { registry, missingComponent });
}
