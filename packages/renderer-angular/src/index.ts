import { createRenderer as createSharedRenderer } from "@designos/renderer-core";
import type { RendererAdapter, RendererOptions, RenderNodeView } from "@designos/renderer-core";
import type { DesignDocument, PageDocument } from "@designos/core";

/** Compiler target paired with this renderer adapter package. */
export const rendererTarget = { id: "angular", kind: "runtime" } as const;
export type { RendererAdapter, RendererOptions, RenderNodeView, NodeComposition } from "@designos/renderer-core";
export { renderPageDocument, resolveNodeComposition } from "@designos/renderer-core";

/** Host component reference: commonly an Angular Type, but intentionally injected. */
export type AngularComponentReference = unknown;
export type AngularComponentMap = Readonly<Record<string, AngularComponentReference>>;

/** Framework-neutral host-runtime node. A host can recursively turn this into Angular views. */
export interface AngularRuntimeNode {
  readonly kind: "angular-component" | "missing-component";
  readonly component: AngularComponentReference | null;
  readonly componentType: string;
  readonly nodeId: string;
  readonly inputs: Readonly<Record<string, unknown>>;
  readonly children: readonly AngularRuntimeNode[];
  readonly slots: Readonly<Record<string, readonly AngularRuntimeNode[]>>;
  readonly parentId?: string;
  readonly slotName?: string;
  readonly design: DesignDocument;
}

export interface AngularRendererOptions extends RendererOptions {
  /** Missing mapping behavior. Defaults to an explicit placeholder node. */
  missingComponent?: "placeholder" | "error";
}

export class AngularMissingComponentError extends Error {
  constructor(readonly componentType: string, readonly nodeId: string) {
    super(`No Angular component mapping for PageNode type "${componentType}" (id "${nodeId}")`);
    this.name = "AngularMissingComponentError";
  }
}

/**
 * Build a host-runtime tree from a canonical PageDocument. Component references
 * (typically Angular component classes) are injected by the host, so this package
 * does not require Angular or a compiler. Shared renderer-core remains authoritative
 * for traversal and single-slot legacy-child projection.
 */
export function createAngularRenderer(
  components: AngularComponentMap,
  options: AngularRendererOptions = {},
): (page: PageDocument, design: DesignDocument) => AngularRuntimeNode {
  const adapter: RendererAdapter<AngularRuntimeNode> = {
    renderNode(view: RenderNodeView<AngularRuntimeNode>): AngularRuntimeNode {
      const component = components[view.node.type];
      if (component === undefined) {
        if (options.missingComponent === "error") {
          throw new AngularMissingComponentError(view.node.type, view.node.id);
        }
        return {
          kind: "missing-component",
          component: null,
          componentType: view.node.type,
          nodeId: view.node.id,
          inputs: view.props,
          children: view.children,
          slots: view.slots,
          parentId: view.parentId,
          slotName: view.slotName,
          design: view.design,
        };
      }
      return {
        kind: "angular-component",
        component,
        componentType: view.node.type,
        nodeId: view.node.id,
        inputs: view.props,
        children: view.children,
        slots: view.slots,
        parentId: view.parentId,
        slotName: view.slotName,
        design: view.design,
      };
    },
  };
  return createSharedRenderer(adapter, options);
}
