import { createRenderer as createSharedRenderer } from "@designos/renderer-core";
import type { RendererAdapter, RendererOptions, RenderNodeView } from "@designos/renderer-core";
type DesignDocument = RenderNodeView<never>["design"];

/** Compiler target paired with this renderer adapter package. */
export const rendererTarget = { id: "swift", kind: "runtime" } as const;
export type { RendererAdapter, RendererOptions, RenderNodeView, NodeComposition } from "@designos/renderer-core";
export { renderPageDocument, resolveNodeComposition } from "@designos/renderer-core";

/** An injected host-side Swift/SwiftUI component identity; never interpreted here. */
export type SwiftComponentReference = unknown;
export type SwiftComponentMap = Readonly<Record<string, SwiftComponentReference>>;

/** Structural PageDocument input contract, compatible with @designos/core. */
export interface SwiftPageDocument {
  readonly version: string;
  readonly meta: Record<string, unknown>;
  readonly root: {
    readonly id: string;
    readonly type: string;
    readonly props: Record<string, unknown>;
    readonly children: SwiftPageDocument["root"][];
    readonly slots?: Record<string, SwiftPageDocument["root"][]>;
  };
}

/**
 * A framework-neutral description of a Swift runtime view. A host adapter can
 * translate this into SwiftUI (or another Swift runtime) without compiler coupling.
 */
export interface SwiftRuntimeNode {
  readonly kind: "swift-component" | "missing-component";
  readonly component: SwiftComponentReference | null;
  readonly componentType: string;
  readonly nodeId: string;
  readonly props: Readonly<Record<string, unknown>>;
  /** Default/ordinary children, in document order. */
  readonly children: readonly SwiftRuntimeNode[];
  /** Named slot children, in document order per slot. */
  readonly slots: Readonly<Record<string, readonly SwiftRuntimeNode[]>>;
  readonly parentId?: string;
  readonly slotName?: string;
  readonly design: DesignDocument;
}

export interface SwiftRendererOptions extends RendererOptions {
  /** Missing component mapping behavior. Defaults to a visible-in-data placeholder node. */
  missingComponent?: "placeholder" | "error";
}

export class SwiftMissingComponentError extends Error {
  constructor(readonly componentType: string, readonly nodeId: string) {
    super(`No Swift component mapping for PageNode type "${componentType}" (id "${nodeId}")`);
    this.name = "SwiftMissingComponentError";
  }
}

/**
 * Build a recursive, host-runtime tree from a PageDocument. The host supplies
 * component identities and decides how to instantiate/render them. No Swift
 * runtime is bundled. Traversal and the legacy single-named-slot projection are
 * delegated to renderer-core and do not mutate the source document.
 */
export function createSwiftRenderer(
  components: SwiftComponentMap,
  options: SwiftRendererOptions = {},
): (page: SwiftPageDocument, design: DesignDocument) => SwiftRuntimeNode {
  const adapter: RendererAdapter<SwiftRuntimeNode> = {
    renderNode(view: RenderNodeView<SwiftRuntimeNode>): SwiftRuntimeNode {
      const component = components[view.node.type];
      if (component === undefined) {
        if (options.missingComponent === "error") {
          throw new SwiftMissingComponentError(view.node.type, view.node.id);
        }
        return {
          kind: "missing-component",
          component: null,
          componentType: view.node.type,
          nodeId: view.node.id,
          props: view.props,
          children: view.children,
          slots: view.slots,
          parentId: view.parentId,
          slotName: view.slotName,
          design: view.design,
        };
      }
      return {
        kind: "swift-component",
        component,
        componentType: view.node.type,
        nodeId: view.node.id,
        props: view.props,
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

/** Alias emphasizing that this API returns a description tree, not mounted views. */
export const createSwiftRuntimeTree = createSwiftRenderer;
