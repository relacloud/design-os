import type { CompilerTargetDefinition, GenerationContext, GenerationResult, IRAttribute, IRNode } from "@designos/compiler-core";
import { TargetRegistry, compileComponent } from "@designos/compiler-core";

function attr(a: IRAttribute): string { if (a.binding?.kind === "event") return `on:${a.binding.eventName || a.name}={${a.binding.code}}`; if (a.binding?.kind === "spread") return `{...${a.binding.code}}`; if (a.binding) return `${a.name}={${a.binding.code}}`; return `${a.name}=\"${a.value || ""}\"`; }
function children(nodes: IRNode[] | undefined, depth: number): string { return (nodes || []).map((n) => render(n, depth)).join("\n"); }
function render(node: IRNode, depth = 1): string { const pad = "  ".repeat(depth); switch (node.kind) {
  case "text": return `${pad}${node.value}`;
  case "expression": return `${pad}{${node.binding.code}}`;
  case "slot": return `${pad}<slot${node.name ? ` name=\"${node.name}\"` : ""} />`;
  case "fragment": return children(node.children, depth);
  case "element": { const attrs = (node.attributes || []).map(attr).join(" "); const open = attrs ? `<${node.tag} ${attrs}` : `<${node.tag}`; return node.children?.length ? `${pad}${open}>\n${children(node.children, depth + 1)}\n${pad}</${node.tag}>` : `${pad}${open} />`; }
  case "component": { const attrs = (node.attributes || []).map(attr).join(" "); const open = attrs ? `<${node.name} ${attrs}` : `<${node.name}`; return node.children?.length ? `${pad}${open}>\n${children(node.children, depth + 1)}\n${pad}</${node.name}>` : `${pad}${open} />`; }
  case "conditional": return `${pad}{#if ${node.condition.code}}\n${children(node.then, depth + 1)}\n${pad}{/if}`;
  case "loop": return `${pad}{#each ${node.collection.code} as ${node.itemName}${node.indexName ? `, ${node.indexName}` : ""}}\n${children(node.children, depth + 1)}\n${pad}{/each}`;
} }

export function generateSvelte(context: GenerationContext): GenerationResult { const c = context.component; const imports = c.imports.map((i) => `import { ${i.names.join(", ")} } from \"${i.source}\";`).join("\n"); const props = c.props.map((p) => `export let ${p.name}${p.optional ? "" : ""}: ${p.type || "unknown"};`).join("\n"); const state = c.state.map((s) => `let ${s.name} = ${s.initialValue};`).join("\n"); const script = [imports, props, state].filter(Boolean).join("\n"); const source = `<script lang=\"ts\">\n${script}\n</script>\n\n${render(c.root)}\n`; return { target: "svelte", files: [{ path: `${c.name}.svelte`, contents: source, kind: "component" }], diagnostics: [] }; }
export const svelteTarget: CompilerTargetDefinition = { name: "svelte", generate: generateSvelte };
export function createSvelteCompiler(): TargetRegistry { const registry = new TargetRegistry(); registry.register(svelteTarget); return registry; }
export { compileComponent };
export type { ComponentIR } from "@designos/compiler-core";
