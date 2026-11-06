import type { CompilerTargetDefinition, GenerationContext, GenerationResult, IRAttribute, IRNode } from "@designos/compiler-core";
import { TargetRegistry, compileComponent } from "@designos/compiler-core";

function attr(a: IRAttribute): string { if (a.binding?.kind === "event") return `on${a.binding.eventName || a.name}={(event) => ${a.binding.code}}`; if (a.binding?.kind === "spread") return `{...${a.binding.code}}`; if (a.binding) return `${a.name}={${a.binding.code}}`; return `${a.name}=\"${a.value || ""}\"`; }
function children(nodes: IRNode[] | undefined, depth: number): string { return (nodes || []).map((n) => render(n, depth)).join("\n"); }
function render(node: IRNode, depth = 2): string { const pad = "  ".repeat(depth); switch (node.kind) {
  case "text": return `${pad}${JSON.stringify(node.value)}`;
  case "expression": return `${pad}{${node.binding.code}}`;
  case "slot": return `${pad}{props.${node.name || "children"}}`;
  case "fragment": return `${pad}<>{\n${children(node.children, depth + 1)}\n${pad}}</>`;
  case "element": { const attrs = (node.attributes || []).map(attr).join(" "); const open = attrs ? `<${node.tag} ${attrs}` : `<${node.tag}`; return node.children?.length ? `${pad}${open}>\n${children(node.children, depth + 1)}\n${pad}</${node.tag}>` : `${pad}${open} />`; }
  case "component": { const attrs = (node.attributes || []).map(attr).join(" "); const open = attrs ? `<${node.name} ${attrs}` : `<${node.name}`; return node.children?.length ? `${pad}${open}>\n${children(node.children, depth + 1)}\n${pad}</${node.name}>` : `${pad}${open} />`; }
  case "conditional": return `${pad}<Show when={() => ${node.condition.code}} fallback={<>${node.otherwise?.length ? `\n${children(node.otherwise, depth + 2)}\n${pad}` : ""}</>}>\n${children(node.then, depth + 1)}\n${pad}</Show>`;
  case "loop": return `${pad}<For each={() => ${node.collection.code}}>{(${node.itemName}, ${node.indexName || "index"}) => <>\n${children(node.children, depth + 1)}\n${pad}</>}</For>`;
} }

export function generateSolid(context: GenerationContext): GenerationResult { const c = context.component; const imports = c.imports.map((i) => `import { ${i.names.join(", ")} } from \"${i.source}\";`).join("\n"); const special = c.root.kind === "conditional" || c.root.kind === "loop" ? `import { For, Show } from \"solid-js\";` : ""; const props = c.props.map((p) => `  ${p.name}${p.optional ? "?" : ""}: ${p.type || "unknown"};`).join("\n"); const source = `${imports}${imports ? "\n" : ""}${special}${special ? "\n" : ""}\nexport interface ${c.name}Props {\n${props || "  [key: string]: unknown;"}\n}\n\nexport default function ${c.name}(props: ${c.name}Props) {\n  return (\n${render(c.root)}\n  );\n}\n`; return { target: "solid", files: [{ path: `${c.name}.tsx`, contents: source, kind: "component" }], diagnostics: [] }; }
export const solidTarget: CompilerTargetDefinition = { name: "solid", generate: generateSolid };
export function createSolidCompiler(): TargetRegistry { const registry = new TargetRegistry(); registry.register(solidTarget); return registry; }
export { compileComponent };
export type { ComponentIR } from "@designos/compiler-core";
