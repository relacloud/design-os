import type { ComponentRegistryContract, DesignDocument, PageDocument } from "@designos/core";
import { renderPageDocument } from "@designos/renderer-core";

export interface DomComponentDefinition {
  tag: string;
  textProp?: string;
}
export type DomComponentMap = Record<string, string | DomComponentDefinition>;
export interface DomRenderOptions {
  components: DomComponentMap;
  registry?: ComponentRegistryContract;
  document?: Document;
}

const validTagName = /^[A-Za-z][A-Za-z0-9._:-]*$/;
const unsafeUrl = /^\s*(?:javascript|vbscript|data):/i;

function componentDefinition(type: string, components: DomComponentMap): DomComponentDefinition {
  const value = components[type];
  const definition = typeof value === "string" ? { tag: value } : value;
  return definition && validTagName.test(definition.tag) ? definition : { tag: "div" };
}

function setDomProps(element: HTMLElement, props: Record<string, unknown>, textProp?: string): void {
  for (const [key, value] of Object.entries(props)) {
    if ([textProp, "children", "slots", "key", "ref"].includes(key) || /^on[a-z]/i.test(key)) continue;
    const name = key === "className" ? "class" : key;
    if (!/^[A-Za-z_:][A-Za-z0-9:._-]*$/.test(name)) continue;
    if (["href", "src", "action", "formaction", "xlink:href"].includes(name.toLowerCase()) && typeof value === "string" && unsafeUrl.test(value)) continue;
    if (name === "style" && value && typeof value === "object" && !Array.isArray(value)) {
      for (const [styleName, styleValue] of Object.entries(value as Record<string, unknown>)) {
        if (styleValue === null || styleValue === undefined || typeof styleValue === "object") continue;
        const cssName = styleName.startsWith("--") ? styleName : styleName.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
        element.style.setProperty(cssName, String(styleValue));
      }
      continue;
    }
    if (value === null || value === undefined) continue;
    if (typeof value === "string" || typeof value === "number") {
      element.setAttribute(name, String(value));
      if (name in element && !name.startsWith("aria-") && !name.startsWith("data-")) {
        try { Reflect.set(element, name, value); } catch { /* Read-only platform properties remain attributes only. */ }
      }
    } else if (typeof value === "boolean") {
      if (value) element.setAttribute(name, name.startsWith("aria-") || name.startsWith("data-") ? "true" : "");
      else element.removeAttribute(name);
    } else {
      try { Reflect.set(element, name, value); } catch { /* Preserve only values accepted by the native element. */ }
    }
  }
}

/** Build a browser DOM fragment from a PageDocument and a component-to-tag map. */
export function renderDomPage(page: PageDocument, design: DesignDocument, options: DomRenderOptions): DocumentFragment {
  const doc = options.document ?? globalThis.document;
  if (!doc) throw new Error("renderDomPage requires a browser Document or options.document");
  const root = renderPageDocument<HTMLElement>(page, design, {
    renderNode(view) {
      const definition = componentDefinition(view.node.type, options.components);
      const element = doc.createElement(definition.tag);
      setDomProps(element, view.node.props, definition.textProp);
      if (view.slotName) element.setAttribute("slot", view.slotName);
      if (!options.components[view.node.type]) element.setAttribute("data-designos-missing", view.node.type);
      const text = definition.textProp ? view.node.props[definition.textProp] : undefined;
      if (typeof text === "string" || typeof text === "number") element.appendChild(doc.createTextNode(String(text)));
      for (const child of view.children) element.appendChild(child);
      for (const nodes of Object.values(view.slots)) for (const child of nodes) element.appendChild(child);
      return element;
    },
  }, { registry: options.registry });
  const fragment = doc.createDocumentFragment();
  fragment.appendChild(root);
  return fragment;
}

/** Replace a container's children with the rendered page; cleanup removes only this render's roots. */
export function mountDomPage(container: Element, page: PageDocument, design: DesignDocument, options: DomRenderOptions): () => void {
  const fragment = renderDomPage(page, design, { ...options, document: container.ownerDocument });
  const roots = [...fragment.childNodes];
  container.replaceChildren(fragment);
  return () => roots.forEach((root) => { if (root.parentNode === container) container.removeChild(root); });
}
