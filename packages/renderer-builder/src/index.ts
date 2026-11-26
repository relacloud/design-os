import { createRenderer as createSharedRenderer, renderPageDocument } from "@designos/renderer-core";
import type { RendererAdapter, RendererOptions, RenderNodeView } from "@designos/renderer-core";
import type { DesignDocument, PageDocument } from "@designos/core";

/** Compiler target paired with this renderer adapter package. */
export const rendererTarget = { id: "builder", kind: "artifact" } as const;
export type { RendererAdapter, RendererOptions, RenderNodeView, NodeComposition } from "@designos/renderer-core";
export { renderPageDocument, resolveNodeComposition } from "@designos/renderer-core";

/** A node in DesignOS's Builder-oriented interchange artifact (not Builder.io JSON). */
export interface BuilderArtifactNode {
  id: string;
  component: string;
  props: Record<string, unknown>;
  children: BuilderArtifactNode[];
  slots: Record<string, BuilderArtifactNode[]>;
}

/** Stable, versioned artifact envelope owned by this package. */
export interface BuilderArtifact {
  format: "designos-builder-artifact";
  formatVersion: 1;
  page: {
    version: string;
    meta: Record<string, unknown>;
    root: BuilderArtifactNode;
  };
}

/**
 * Create a PageDocument renderer using a host-owned builder runtime or artifact adapter.
 * No framework or compiler dependency is loaded by this package.
 */
export function createRenderer<T>(adapter: RendererAdapter<T>, options: RendererOptions = {}) {
  return createSharedRenderer(adapter, options);
}

/**
 * Adapt the framework-neutral traversal to DesignOS's documented Builder artifact.
 * Core traversal owns child/slot composition, including legacy single-slot projection.
 */
export function renderBuilderArtifact(document: PageDocument, design: DesignDocument, options: RendererOptions = {}): BuilderArtifact {
  const root = renderPageDocument(document, design, builderArtifactAdapter, options);
  return {
    format: "designos-builder-artifact",
    formatVersion: 1,
    page: {
      version: document.version,
      meta: canonicalize(document.meta, "page.meta") as Record<string, unknown>,
      root,
    },
  };
}

/** Serialize with stable object-key ordering and JSON-safe escaping. */
export function serializeBuilderArtifact(document: PageDocument, design: DesignDocument, options: RendererOptions = {}): string {
  return JSON.stringify(canonicalize(renderBuilderArtifact(document, design, options), "artifact"), null, 2);
}

const builderArtifactAdapter: RendererAdapter<BuilderArtifactNode> = {
  renderNode(view) {
    return {
      id: view.node.id,
      component: view.node.type,
      props: canonicalize(view.props, `node(${view.node.id}).props`) as Record<string, unknown>,
      children: view.children,
      slots: canonicalize(view.slots, `node(${view.node.id}).slots`) as Record<string, BuilderArtifactNode[]>,
    };
  },
};

/** Convert unknown prop values to JSON-safe values without silently dropping data. */
function canonicalize(value: unknown, path: string, ancestors = new Set<object>()): unknown {
  if (value === null || typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new TypeError(`${path} contains a non-finite number`);
    return value;
  }
  if (typeof value !== "object") throw new TypeError(`${path} contains a non-JSON value`);
  if (ancestors.has(value)) throw new TypeError(`${path} contains a circular reference`);
  ancestors.add(value);
  try {
    if (Array.isArray(value)) return value.map((item, index) => canonicalize(item, `${path}[${index}]`, ancestors));
    const output: Record<string, unknown> = {};
    for (const key of Object.keys(value).sort()) {
      const item = (value as Record<string, unknown>)[key];
      if (item === undefined) throw new TypeError(`${path}.${key} is undefined and cannot be represented in JSON`);
      output[key] = canonicalize(item, `${path}.${key}`, ancestors);
    }
    return output;
  } finally {
    ancestors.delete(value);
  }
}
