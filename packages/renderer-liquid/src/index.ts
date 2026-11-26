import { createRenderer as createSharedRenderer } from "@designos/renderer-core";
import type { RendererAdapter, RendererOptions, RenderNodeView } from "@designos/renderer-core";
type DesignDocument = RenderNodeView<never>["design"];

/** Compiler target paired with this renderer adapter package. */
export const rendererTarget = { id: "liquid", kind: "artifact" } as const;
export type { RendererAdapter, RendererOptions, RenderNodeView, NodeComposition } from "@designos/renderer-core";
export { renderPageDocument, resolveNodeComposition } from "@designos/renderer-core";

/**
 * Portable JSON artifact emitted by this package. This is a DesignOS-owned
 * interchange shape, not a claim of compatibility with Shopify Liquid themes.
 */
export interface LiquidArtifactNode {
  id: string;
  type: string;
  props: Record<string, unknown>;
  children: LiquidArtifactNode[];
  slots: Record<string, LiquidArtifactNode[]>;
}

export interface LiquidArtifact {
  format: "designos-liquid-artifact";
  version: 1;
  page: { version: string; meta: Record<string, unknown> };
  root: LiquidArtifactNode;
}

/** Minimal structural PageDocument contract; avoids a compiler/core dependency. */
export interface LiquidPageDocument {
  version: string;
  meta: { title?: string; slug?: string; description?: string; createdAt?: string; updatedAt?: string };
  root: import("@designos/renderer-core").RenderNodeView<never>["node"];
}

function stableValue(value: unknown, ancestors = new Set<object>()): unknown {
  if (value === null || typeof value !== "object") return value;
  if (ancestors.has(value)) throw new TypeError("Liquid artifact values must not contain cycles");
  ancestors.add(value);
  let result: unknown;
  if (Array.isArray(value)) {
    result = value.map((item) => stableValue(item, ancestors));
  } else {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[key] = stableValue((value as Record<string, unknown>)[key], ancestors);
    }
    result = sorted;
  }
  ancestors.delete(value);
  return result;
}

/**
 * Create an artifact from a PageDocument. Shared renderer-core owns traversal,
 * including registry-driven legacy child-to-single-slot projection.
 */
export function createLiquidArtifact(data: LiquidPageDocument, design: DesignDocument, options: RendererOptions = {}): LiquidArtifact {
  const root = createSharedRenderer<LiquidArtifactNode>({
    renderNode(view: RenderNodeView<LiquidArtifactNode>): LiquidArtifactNode {
      const slots: Record<string, LiquidArtifactNode[]> = {};
      for (const name of Object.keys(view.slots).sort()) slots[name] = view.slots[name];
      return {
        id: view.node.id,
        type: view.node.type,
        props: stableValue(view.props) as Record<string, unknown>,
        children: view.children,
        slots,
      };
    },
  }, options)(data, design);
  return {
    format: "designos-liquid-artifact",
    version: 1,
    page: { version: data.version, meta: stableValue(data.meta) as Record<string, unknown> },
    root,
  };
}

/**
 * Serialize to deterministic JSON. JSON string escaping protects delimiters and
 * control characters; additionally escape HTML-significant characters so the
 * output remains inert if embedded in an HTML script/data context.
 */
export function serializeLiquidArtifact(data: LiquidPageDocument, design: DesignDocument, options: RendererOptions = {}): string {
  const json = JSON.stringify(stableValue(createLiquidArtifact(data, design, options)));
  return json.replace(/[<>&\u2028\u2029]/g, (character) => ({
    "<": "\\u003c", ">": "\\u003e", "&": "\\u0026", "\u2028": "\\u2028", "\u2029": "\\u2029",
  })[character]!);
}

/** Generic shared-core adapter escape hatch for host-owned formats. */
export function createRenderer<T>(adapter: RendererAdapter<T>, options: RendererOptions = {}) {
  return createSharedRenderer(adapter, options);
}
