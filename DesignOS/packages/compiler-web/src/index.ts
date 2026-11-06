import type { CompilerTargetDefinition, Diagnostic, GenerationContext, GenerationResult, IRAttribute, IRNode } from "@designos/compiler-core";
import { TargetRegistry, compileComponent } from "@designos/compiler-core";

function attr(a: IRAttribute): string { if (a.binding) return `${a.name}=\"{{${a.binding.code}}}\"`; return `${a.name}=\"${a.value || ""}\"`; }
function render(node: IRNode, depth = 0): string {
  const pad = "  ".repeat(depth);
  switch (node.kind) {
    case "text": return `${pad}${node.value}`;
    case "expression": return `${pad}<!-- designos: ${node.binding.code} -->`;
    case "slot": return `${pad}<slot${node.name ? ` name=\"${node.name}\"` : ""}></slot>`;
    case "fragment": return (node.children || []).map((n) => render(n, depth)).join("\n");
    case "element": { const attrs = (node.attributes || []).map(attr).join(" "); const open = attrs ? `<${node.tag} ${attrs}` : `<${node.tag}`; return node.children?.length ? `${pad}${open}>\n${(node.children || []).map((n) => render(n, depth + 1)).join("\n")}\n${pad}</${node.tag}>` : `${pad}${open}></${node.tag}>`; }
    case "component": { const attrs = (node.attributes || []).map(attr).join(" "); const open = attrs ? `<${node.name} ${attrs}` : `<${node.name}`; return node.children?.length ? `${pad}${open}>\n${(node.children || []).map((n) => render(n, depth + 1)).join("\n")}\n${pad}</${node.name}>` : `${pad}${open}></${node.name}>`; }
    case "conditional": return `${pad}<!-- if: ${node.condition.code} -->\n${(node.then || []).map((n) => render(n, depth)).join("\n")}\n${node.otherwise?.length ? `${pad}<!-- else -->\n${node.otherwise.map((n) => render(n, depth)).join("\n")}` : ""}`;
    case "loop": return `${pad}<!-- for: ${node.itemName} in ${node.collection.code} -->\n${node.children.map((n) => render(n, depth)).join("\n")}`;
  }
}

export function generateWeb(context: GenerationContext): GenerationResult {
  const mode = context.options.mode === "custom-element" ? "custom-element" : "html";
  const template = render(context.component.root);
  const diagnostics: Diagnostic[] = [];
  if (context.component.root.kind === "expression" || context.component.root.kind === "conditional" || context.component.root.kind === "loop") diagnostics.push({ severity: "warning", code: "WEB_DYNAMIC_PLACEHOLDER", message: "Dynamic bindings are emitted as designos comments/placeholders for static web output." });
  if (mode === "html") return { target: "html", files: [{ path: `${context.component.name}.html`, contents: template + "\n", kind: "component" }], diagnostics };
  const script = `const template = ${JSON.stringify(template)};\nclass ${context.component.name}Element extends HTMLElement { connectedCallback() { this.innerHTML = template; } }\ncustomElements.define("${context.component.name.toLowerCase()}", ${context.component.name}Element);\n`;
  return { target: "html", files: [{ path: `${context.component.name}.js`, contents: script, kind: "component" }], diagnostics };
}
export const webTarget: CompilerTargetDefinition = { name: "html", generate: generateWeb };
export function createWebCompiler(): TargetRegistry { const registry = new TargetRegistry(); registry.register(webTarget); return registry; }
export { compileComponent };
export type { ComponentIR } from "@designos/compiler-core";
