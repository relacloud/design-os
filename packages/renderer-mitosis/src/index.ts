import type { DesignDocument, PageDocument } from "@designos/core";
import { createRenderer as createSharedRenderer, renderPageDocument } from "@designos/renderer-core";
import type { RendererAdapter, RendererOptions, RenderNodeView } from "@designos/renderer-core";

/** Compiler target paired with this renderer package. */
export const rendererTarget = { id: "mitosis", kind: "artifact" } as const;
export type { RendererAdapter, RendererOptions, RenderNodeView, NodeComposition } from "@designos/renderer-core";
export { renderPageDocument, resolveNodeComposition } from "@designos/renderer-core";

/** Small target-facing component tree. `children` is default composition; `slots` are named composition. */
export interface MitosisArtifactNode {
  name: string;
  id: string;
  props: Record<string, unknown>;
  children: MitosisArtifactNode[];
  slots: Record<string, MitosisArtifactNode[]>;
}

/** Explicit DesignOS interchange envelope; not the undocumented Mitosis compiler JSON schema. */
export interface MitosisArtifact {
  format: "designos-mitosis-artifact";
  formatVersion: 1;
  document: { version: string; meta: Record<string, unknown> };
  root: MitosisArtifactNode;
}

function stableValue(value: unknown, ancestors = new Set<object>()): unknown {
  if (value === null || typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "bigint") return value.toString();
  if (typeof value !== "object") return undefined;
  if (ancestors.has(value)) return "[Circular]";
  ancestors.add(value);
  let result: unknown;
  if (Array.isArray(value)) {
    result = value.map((entry) => stableValue(entry, ancestors) ?? null);
  } else {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value).sort()) {
      // Avoid prototype-sensitive keys in output objects.
      if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
      const safe = stableValue((value as Record<string, unknown>)[key], ancestors);
      if (safe !== undefined) out[key] = safe;
    }
    result = out;
  }
  ancestors.delete(value);
  return result;
}

function artifactNode(view: RenderNodeView<MitosisArtifactNode>): MitosisArtifactNode {
  return {
    name: view.node.type,
    id: view.node.id,
    props: (stableValue(view.props) ?? {}) as Record<string, unknown>,
    children: view.children,
    slots: Object.fromEntries(Object.keys(view.slots).sort().map((name) => [name, view.slots[name]])),
  };
}

/** Build the documented DesignOS Mitosis-oriented artifact, preserving core slot projection semantics. */
export function renderMitosisArtifact(data: PageDocument, design: DesignDocument, options: RendererOptions = {}): MitosisArtifact {
  return {
    format: "designos-mitosis-artifact",
    formatVersion: 1,
    document: {
      version: data.version,
      meta: (stableValue(data.meta) ?? {}) as Record<string, unknown>,
    },
    root: renderPageDocument(data, design, { renderNode: artifactNode }, options),
  };
}

/** Serialize to deterministic JSON. JSON string escaping is applied by JSON.stringify. */
export function serializeMitosisArtifact(data: PageDocument, design: DesignDocument, options: RendererOptions = {}): string {
  return JSON.stringify(renderMitosisArtifact(data, design, options), null, 2);
}

/** Generic shared adapter factory retained for consumers with a host-owned artifact representation. */
export function createRenderer<T>(adapter: RendererAdapter<T>, options: RendererOptions = {}) {
  return createSharedRenderer(adapter, options);
}
