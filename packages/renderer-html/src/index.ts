import type { ComponentRegistryContract, DesignDocument, PageDocument } from "@designos/core";
import { renderPageDocument as traversePageDocument } from "@designos/renderer-core";
import type { RendererOptions } from "@designos/renderer-core";

export const rendererTarget = { id: "html", kind: "artifact" } as const;

export interface HtmlComponentDefinition {
  tag: string;
  /** Optional prop to emit as escaped text content instead of an attribute. */
  textProp?: string;
}
export type HtmlComponentMap = Record<string, string | HtmlComponentDefinition>;
export interface HtmlRenderOptions extends RendererOptions {
  components: HtmlComponentMap;
}

const VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
const BOOLEAN_ATTRIBUTES = new Set(["allowfullscreen", "async", "autofocus", "autoplay", "checked", "controls", "defer", "disabled", "hidden", "loop", "multiple", "muted", "open", "readonly", "required", "selected"]);
const escapeHtml = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const validName = /^[A-Za-z][A-Za-z0-9:_-]*$/;

function serializeStyle(value: unknown): string | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return typeof value === "string" ? value : undefined;
  const declarations = Object.entries(value as Record<string, unknown>).flatMap(([key, item]) => {
    if (item === null || item === undefined || typeof item === "object") return [];
    const cssName = key.startsWith("--") ? key : key.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);
    return [`${cssName}:${String(item)}`];
  });
  return declarations.join(";");
}

function serializeAttributes(props: Record<string, unknown>, textProp?: string): string {
  const attributes: string[] = [];
  for (const [rawName, value] of Object.entries(props)) {
    if (rawName === textProp || rawName === "children" || rawName === "slots" || rawName === "key" || rawName === "ref") continue;
    if (/^on[a-z]/i.test(rawName) || !validName.test(rawName)) continue;
    const name = rawName === "className" ? "class" : rawName;
    if (name === "style") {
      const style = serializeStyle(value);
      if (style) attributes.push(`style="${escapeHtml(style)}"`);
      continue;
    }
    if (value === null || value === undefined || typeof value === "object") continue;
    if (["href", "src", "action", "formaction", "xlink:href"].includes(name.toLowerCase()) && /^\s*(?:javascript|vbscript|data):/i.test(String(value))) continue;
    if (typeof value === "boolean") {
      if (BOOLEAN_ATTRIBUTES.has(name.toLowerCase())) {
        if (value) attributes.push(`${name}=""`);
      } else if (name.startsWith("aria-") || name.startsWith("data-")) {
        attributes.push(`${name}="${String(value)}"`);
      }
      continue;
    }
    attributes.push(`${name}="${escapeHtml(String(value))}"`);
  }
  return attributes.length ? ` ${attributes.join(" ")}` : "";
}

function definitionFor(type: string, components: HtmlComponentMap): HtmlComponentDefinition {
  const found = components[type];
  const definition = typeof found === "string" ? { tag: found } : found;
  return definition && validName.test(definition.tag) ? definition : { tag: "div" };
}

/** Serialize a canonical PageDocument to escaped HTML using an explicit component-to-tag map. */
export function renderHtmlPage(page: PageDocument, design: DesignDocument, options: HtmlRenderOptions): string {
  return traversePageDocument<string>(page, design, {
    renderNode(view) {
      const definition = definitionFor(view.node.type, options.components);
      const tag = definition.tag;
      const text = definition.textProp ? view.node.props[definition.textProp] : undefined;
      const textContent = typeof text === "string" || typeof text === "number" ? escapeHtml(String(text)) : "";
      const descendants = [
        ...view.children,
        ...Object.values(view.slots).flat(),
      ].join("");
      const children = `${textContent}${descendants}`;
      const slotAttribute = view.slotName ? ` slot="${escapeHtml(view.slotName)}"` : "";
      const attributes = serializeAttributes(view.node.props, definition.textProp);
      const missingAttribute = options.components[view.node.type] ? "" : ` data-designos-missing="${escapeHtml(view.node.type)}"`;
      if (VOID_TAGS.has(tag.toLowerCase())) return `<${tag}${attributes}${slotAttribute}${missingAttribute}>`;
      return `<${tag}${attributes}${slotAttribute}${missingAttribute}>${children}</${tag}>`;
    },
  }, { registry: options.registry });
}

export type { RendererAdapter, RendererOptions, RenderNodeView, NodeComposition } from "@designos/renderer-core";
export { resolveNodeComposition } from "@designos/renderer-core";
