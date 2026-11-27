import { createElement, Fragment, type ComponentType, type ReactNode } from "react";
import type { ComponentRegistryContract, DesignDocument, PageDocument } from "@designos/core";
import { renderPageDocument } from "@designos/renderer-core";

export type ReactCompatibleComponentMap = Record<string, ComponentType<any>>;

export interface ReactCompatibleRenderOptions {
  registry?: ComponentRegistryContract;
  missingComponent?: ComponentType<any>;
}

/** Stateless React-element projection shared by React-compatible runtime targets. */
export function renderReactPage(
  page: PageDocument,
  design: DesignDocument,
  components: ReactCompatibleComponentMap,
  options: ReactCompatibleRenderOptions = {},
): ReactNode {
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
