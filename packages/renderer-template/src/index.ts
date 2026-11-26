import { renderPageDocument } from "@designos/renderer-core";
import type { RendererOptions } from "@designos/renderer-core";
import type { RenderNodeView } from "@designos/renderer-core";
type DesignDocument = RenderNodeView<never>["design"];
type PageDocument = Parameters<typeof renderPageDocument>[0];

/** Compiler target paired with this artifact renderer. */
export const rendererTarget = { id: "template", kind: "artifact" } as const;
export type { RendererAdapter, RendererOptions, RenderNodeView, NodeComposition } from "@designos/renderer-core";
export { renderPageDocument, resolveNodeComposition } from "@designos/renderer-core";

/** DesignOS-owned JSON artifact; not a third-party template-engine format. */
export interface TemplateArtifact {
  format: "designos-template-artifact";
  formatVersion: 1;
  document: { version: string; meta: Record<string, unknown> };
  root: TemplateArtifactNode;
}
export interface TemplateArtifactNode {
  id: string;
  type: string;
  props: Record<string, unknown>;
  children: TemplateArtifactNode[];
  slots: Record<string, TemplateArtifactNode[]>;
}

/** Serialize the canonical document through renderer-core's authoritative traversal. */
export function renderTemplateArtifact(data: PageDocument, design: DesignDocument, options: RendererOptions = {}): TemplateArtifact {
  const root = renderPageDocument(data, design, {
    renderNode: ({ node, props, children, slots }) => ({
      id: safeText(node.id), type: safeText(node.type),
      props: sanitizeValue(props) as Record<string, unknown>, children, slots,
    }),
  }, options) as TemplateArtifactNode;
  return {
    format: "designos-template-artifact", formatVersion: 1,
    document: { version: safeText(data.version), meta: sanitizeValue(data.meta) as Record<string, unknown> },
    root,
  };
}

/** Deterministic compact JSON encoding (object keys in props/meta are sorted). */
export function serializeTemplateArtifact(data: PageDocument, design: DesignDocument, options: RendererOptions = {}): string {
  return JSON.stringify(renderTemplateArtifact(data, design, options));
}

/** Create a reusable PageDocument-to-template-artifact renderer. */
export function createRenderer(options: RendererOptions = {}) {
  return (page: PageDocument, design: DesignDocument): TemplateArtifact => renderTemplateArtifact(page, design, options);
}

function safeText(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}
function sanitizeValue(value: unknown): unknown {
  if (typeof value === "string") return safeText(value);
  if (Array.isArray(value)) return value.map(sanitizeValue);
  if (value && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      result[safeText(key)] = sanitizeValue((value as Record<string, unknown>)[key]);
    }
    return result;
  }
  return value;
}
