import type { ComponentRegistryContract, DesignDocument, PageDocument, PageNode } from "@designos/core";
export { createDesignRuntime } from "./design-runtime";
export type { DesignRuntime } from "./design-runtime";

/** Resolved composition for one authored node, without mutating its PageDocument. */
export interface NodeComposition {
  children: PageNode[];
  slots: Record<string, PageNode[]>;
}

/** A target-neutral view passed to framework renderers or artifact adapters. */
export interface RenderNodeView<T> {
  node: PageNode;
  design: DesignDocument;
  props: Record<string, unknown>;
  children: T[];
  slots: Record<string, T[]>;
  parentId?: string;
  slotName?: string;
}

/** The only target-specific operation needed by the shared page traversal. */
export interface RendererAdapter<T> {
  renderNode(view: RenderNodeView<T>): T;
}

export interface RendererOptions {
  registry?: ComponentRegistryContract;
}

const EMPTY_DESIGN: DesignDocument = { schemaVersion: "1", siteId: "", tokens: {} };

/**
 * Resolves child and named-slot collections using manifest constraints, including
 * legacy `children` content for a component with one named slot. The authored
 * PageNode remains unchanged.
 */
export function resolveNodeComposition(node: PageNode, registry?: ComponentRegistryContract): NodeComposition {
  const manifest = registry?.get(node.type);
  const declaredSlots = manifest?.slots ?? [];
  const hasExplicitSlots = node.slots ?? {};
  const legacySlot = declaredSlots.length === 1 &&
    !manifest?.capabilities?.canHaveChildren &&
    node.children.length > 0 &&
    !Object.prototype.hasOwnProperty.call(hasExplicitSlots, declaredSlots[0].name)
    ? declaredSlots[0]
    : undefined;
  const slotNames = new Set([
    ...declaredSlots.map((slot) => slot.name),
    ...Object.keys(hasExplicitSlots),
  ]);
  const slots = Object.fromEntries([...slotNames].map((name) => [
    name,
    legacySlot?.name === name ? node.children : hasExplicitSlots[name] ?? [],
  ]));
  return {
    children: legacySlot ? [] : node.children,
    slots,
  };
}

/**
 * Traverses a canonical PageDocument and delegates each node to a platform or
 * artifact adapter. Parent/slot identity is preserved for runtime integrations.
 */
export function renderPageDocument<T>(page: PageDocument, design: DesignDocument, adapter: RendererAdapter<T>, options?: RendererOptions): T;
/** @deprecated Pass the design document as the second argument. */
export function renderPageDocument<T>(page: PageDocument, adapter: RendererAdapter<T>, options?: RendererOptions): T;
export function renderPageDocument<T>(
  page: PageDocument,
  designOrAdapter: DesignDocument | RendererAdapter<T>,
  adapterOrOptions: RendererAdapter<T> | RendererOptions = {},
  maybeOptions: RendererOptions = {},
): T {
  const hasExplicitDesign = "schemaVersion" in designOrAdapter;
  const design = hasExplicitDesign ? designOrAdapter : EMPTY_DESIGN;
  const adapter = (hasExplicitDesign ? adapterOrOptions : designOrAdapter) as RendererAdapter<T>;
  const options = (hasExplicitDesign ? maybeOptions : adapterOrOptions) as RendererOptions;
  const renderNode = (node: PageNode, parentId?: string, slotName?: string): T => {
    const composition = resolveNodeComposition(node, options.registry);
    const children = composition.children.map((child) => renderNode(child, node.id));
    const slots = Object.fromEntries(Object.entries(composition.slots).map(([name, nodes]) => [
      name,
      nodes.map((child) => renderNode(child, node.id, name)),
    ]));
    return adapter.renderNode({
      node,
      design,
      props: node.props,
      children,
      slots,
      parentId,
      slotName,
    });
  };
  return renderNode(page.root);
}

/** Build a reusable renderer function around a framework or artifact adapter. */
export function createRenderer<T>(adapter: RendererAdapter<T>, options: RendererOptions = {}) {
  return (page: PageDocument, design: DesignDocument = EMPTY_DESIGN): T => renderPageDocument(page, design, adapter, options);
}
