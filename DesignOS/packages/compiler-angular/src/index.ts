import type { CompilerTargetDefinition, GenerationContext, GenerationResult, IRAttribute, IRNode } from "@designos/compiler-core";
import { TargetRegistry, compileComponent } from "@designos/compiler-core";

function attr(a: IRAttribute): string {
  if (a.binding?.kind === "event") return `(${a.binding.eventName || a.name})="${a.binding.code}"`;
  if (a.binding?.kind === "spread") return `[attr]="${a.binding.code}"`;
  if (a.binding) return `[${a.name}]="${a.binding.code}"`;
  return `${a.name}="${a.value || ""}"`;
}
function children(nodes: IRNode[] | undefined, depth: number): string { return (nodes || []).map((n) => render(n, depth)).join("\n"); }
function render(node: IRNode, depth = 2): string {
  const pad = "  ".repeat(depth);
  switch (node.kind) {
    case "text": return `${pad}${node.value}`;
    case "expression": return `${pad}{{ ${node.binding.code} }}`;
    case "slot": return `${pad}<ng-content${node.name ? ` select=\"[slot=${node.name}]\"` : ""}></ng-content>`;
    case "fragment": return children(node.children, depth);
    case "element": { const attrs = (node.attributes || []).map(attr).join(" "); const open = attrs ? `<${node.tag} ${attrs}` : `<${node.tag}`; return node.children?.length ? `${pad}${open}>\n${children(node.children, depth + 1)}\n${pad}</${node.tag}>` : `${pad}${open} />`; }
    case "component": { const attrs = (node.attributes || []).map(attr).join(" "); const open = attrs ? `<${node.name} ${attrs}` : `<${node.name}`; return node.children?.length ? `${pad}${open}>\n${children(node.children, depth + 1)}\n${pad}</${node.name}>` : `${pad}${open} />`; }
    case "conditional": return `${pad}<ng-container *ngIf=\"${node.condition.code}\">\n${children(node.then, depth + 1)}\n${pad}</ng-container>${node.otherwise?.length ? `\n${pad}<ng-container *ngIf=\"!(${node.condition.code})\">\n${children(node.otherwise, depth + 1)}\n${pad}</ng-container>` : ""}`;
    case "loop": return `${pad}<ng-container *ngFor=\"let ${node.itemName} of ${node.collection.code}; let ${node.indexName || "index"}=index\">\n${children(node.children, depth + 1)}\n${pad}</ng-container>`;
  }
}

export function generateAngular(context: GenerationContext): GenerationResult {
  const c = context.component;
  const inputs = c.props.map((p) => `  @Input() ${p.name}${p.optional ? "?" : "!"}: ${p.type || "unknown"};`).join("\n");
  const imports = `import { Component, Input } from \"@angular/core\";`;
  const source = `${imports}\n\n@Component({\n  selector: \"${c.name.toLowerCase()}\",\n  standalone: true,\n  template: \`${render(c.root, 2)}\`\n})\nexport class ${c.name}Component {\n${inputs || "  // No inputs"}\n}\n`;
  return { target: "angular", files: [{ path: `${c.name}.component.ts`, contents: source, kind: "component" }], diagnostics: [] };
}
export const angularTarget: CompilerTargetDefinition = { name: "angular", generate: generateAngular };
export function createAngularCompiler(): TargetRegistry { const registry = new TargetRegistry(); registry.register(angularTarget); return registry; }
export { compileComponent };
export type { ComponentIR } from "@designos/compiler-core";
