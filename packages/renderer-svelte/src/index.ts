import { createRenderer as createSharedRenderer } from "@designos/renderer-core";
import type { RenderNodeView, RendererOptions } from "@designos/renderer-core";

/** Compiler target paired with this renderer package. */
export const rendererTarget = { id: "svelte", kind: "runtime" } as const;
export type { RendererAdapter, RendererOptions, RenderNodeView, NodeComposition } from "@designos/renderer-core";
export { renderPageDocument, resolveNodeComposition } from "@designos/renderer-core";

/** Values a host renderer needs to create one instance of a mapped component. */
export interface SvelteComponentInput {
  /** Resolved host component constructor/definition, or undefined when missing. */
  component: unknown;
  /** Authored PageNode props. */
  props: Record<string, unknown>;
  design: RenderNodeView<unknown>["design"];
  /** Rendered default children, kept separate from named slots. */
  children: unknown[];
  /** Rendered named slot contents keyed by slot name. */
  slots: Record<string, unknown[]>;
  /** Stable PageDocument identity and location metadata. */
  node: RenderNodeView<unknown>["node"];
  parentId?: string;
  slotName?: string;
  /** True only for an unresolved mapping rendered through missingComponent. */
  missing: boolean;
}

/** Host-runtime integration contract; implement with the Svelte version/runtime used by the host. */
export interface SvelteHostRuntime<T> {
  createComponent(input: SvelteComponentInput): T;
  /** Optional deterministic fallback for unknown component types. */
  missingComponent?(type: string, input: SvelteComponentInput): T;
}

export interface SvelteRendererOptions extends RendererOptions {
  /** Mapping from PageNode.type to Svelte component definitions/constructors. */
  components: Readonly<Record<string, unknown>> | ReadonlyMap<string, unknown>;
  /** Throw on unmapped nodes if no host missingComponent fallback is supplied. Defaults to true. */
  throwOnMissing?: boolean;
}

function lookupComponent(components: SvelteRendererOptions["components"], type: string): unknown {
  if ("get" in components && typeof components.get === "function") return components.get(type);
  return (components as Readonly<Record<string, unknown>>)[type];
}

/**
 * Build a runtime tree with the host's Svelte runtime. No Svelte package is loaded here:
 * Svelte component creation APIs differ by major version and execution environment.
 */
export function createSvelteRenderer<T>(runtime: SvelteHostRuntime<T>, options: SvelteRendererOptions) {
  const { components, throwOnMissing = true, registry } = options;
  return createSharedRenderer<T>({
    renderNode(view) {
      const component = lookupComponent(components, view.node.type);
      const missing = component === undefined;
      const input: SvelteComponentInput = {
        component,
        props: view.props,
        design: view.design,
        children: view.children,
        slots: view.slots,
        node: view.node,
        parentId: view.parentId,
        slotName: view.slotName,
        missing,
      };
      if (missing) {
        if (runtime.missingComponent) return runtime.missingComponent(view.node.type, input);
        if (throwOnMissing) throw new Error(`No Svelte component mapped for PageNode type "${view.node.type}"`);
      }
      return runtime.createComponent(input);
    },
  }, { registry });
}
/** Alias for callers that prefer the package-level renderer naming. */
export const createRenderer = createSvelteRenderer;
