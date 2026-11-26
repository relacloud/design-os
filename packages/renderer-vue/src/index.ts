import { defineComponent, h, type Component, type PropType, type VNode } from "vue";
import type { ComponentRegistryContract, DesignDocument, PageDocument } from "@designos/core";
import { renderPageDocument as traversePageDocument } from "@designos/renderer-core";
import type { RendererOptions } from "@designos/renderer-core";

export const rendererTarget = { id: "vue", kind: "runtime" } as const;
export type VueComponentMap = Record<string, Component>;

export interface VueRenderProps {
  page: PageDocument;
  design: DesignDocument;
  components: VueComponentMap;
  registry?: ComponentRegistryContract;
}

/** Convert a PageDocument to Vue VNodes using the host's component registry. */
export function renderVuePage(page: PageDocument, design: DesignDocument, components: VueComponentMap, options: RendererOptions = {}): VNode {
  return traversePageDocument(page, design, {
    renderNode(view) {
      const component = components[view.node.type];
      if (!component) {
        return h("div", { "data-designos-missing": view.node.type }, view.children);
      }
      const namedSlots = Object.fromEntries(Object.entries(view.slots).map(([name, nodes]) => [name, () => nodes]));
      const vueSlots = {
        ...namedSlots,
        default: namedSlots.default ?? (() => view.children),
      };
      return h(component, { ...view.props, design: view.design, slots: view.slots }, vueSlots);
    },
  }, options);
}

/** Vue component that renders the canonical DesignOS PageDocument. */
export const Render = defineComponent({
  name: "DesignOSRender",
  props: {
    page: { type: Object as PropType<PageDocument>, required: true },
    design: { type: Object as PropType<DesignDocument>, required: true },
    components: { type: Object as PropType<VueComponentMap>, required: true },
    registry: { type: Object as PropType<ComponentRegistryContract>, required: false },
  },
  setup(props) {
      return () => renderVuePage(props.page, props.design, props.components, { registry: props.registry });
  },
});

export { renderPageDocument, resolveNodeComposition } from "@designos/renderer-core";
export type { RendererAdapter, RendererOptions, RenderNodeView, NodeComposition } from "@designos/renderer-core";
export { designStyle } from "./utils/design-style";
