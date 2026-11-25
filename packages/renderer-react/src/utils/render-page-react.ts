import { createElement, Fragment, type ComponentType, type ReactNode } from "react";
import type { ComponentRegistryContract, DesignDocument, PageDocument } from "@designos/core";
import { renderPageDocument } from "@designos/renderer-core";

export type ReactCompatibleComponentMap = Record<string, ComponentType<any>>;

export interface ReactCompatibleRenderOptions {
  registry?: ComponentRegistryContract;
  missingComponent?: ComponentType<any>;
}

const EMPTY_DESIGN: DesignDocument = { schemaVersion: "1", siteId: "", tokens: {} };

/** Stateless React-element projection shared by React-compatible runtime targets. */
export function renderReactPage(page: PageDocument, design: DesignDocument, components: ReactCompatibleComponentMap, options?: ReactCompatibleRenderOptions): ReactNode;
/** @deprecated Pass the design document as the second argument. */
export function renderReactPage(page: PageDocument, components: ReactCompatibleComponentMap, options?: ReactCompatibleRenderOptions): ReactNode;
export function renderReactPage(
  page: PageDocument,
  designOrComponents: DesignDocument | ReactCompatibleComponentMap,
  componentsOrOptions: ReactCompatibleComponentMap | ReactCompatibleRenderOptions = {},
  maybeOptions: ReactCompatibleRenderOptions = {},
): ReactNode {
  const hasExplicitDesign = "schemaVersion" in designOrComponents;
  const design = (hasExplicitDesign ? designOrComponents : EMPTY_DESIGN) as DesignDocument;
  const components = (hasExplicitDesign ? componentsOrOptions : designOrComponents) as ReactCompatibleComponentMap;
  const options = (hasExplicitDesign ? maybeOptions : componentsOrOptions) as ReactCompatibleRenderOptions;
  return renderPageDocument<ReactNode>(page, design, {
    renderNode(view) {
      const Component = components[view.node.type];
      if (!Component) {
        const Missing = options.missingComponent;
        return Missing
          ? createElement(Missing, { componentType: view.node.type }, ...view.children)
          : createElement(Fragment, null, ...view.children);
      }
      return createElement(Component, { ...view.props, design: view.design, slots: view.slots }, ...view.children);
    },
  }, { registry: options.registry });
}
