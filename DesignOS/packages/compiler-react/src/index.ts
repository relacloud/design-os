import type { ComponentIR, GenerationContext, GenerationResult, IRAttribute, IRBinding, IRNode, CompilerTargetDefinition } from "@designos/compiler-core";
import { TargetRegistry, compileComponent } from "@designos/compiler-core";

function escape(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/`/g, "\\`");
}

function attribute(attribute: IRAttribute): string {
  if (attribute.binding?.kind === "spread") return `{...(${attribute.binding.code})}`;
  if (attribute.binding?.kind === "event") {
    const event = attribute.binding.eventName || attribute.name;
    const parameters = attribute.binding.parameters?.join(", ") || "event";
    return `${event}={((${parameters}) => (${attribute.binding.code}))}`;
  }
  if (attribute.binding) return `${attribute.name}={${attribute.binding.code}}`;
  return `${attribute.name}="${escape(attribute.value || "")}"`;
}

function renderChildren(children: IRNode[] | undefined, depth: number): string {
  return (children || []).map((child) => renderNode(child, depth)).join("\n");
}

function renderNode(node: IRNode, depth = 2): string {
  const pad = "  ".repeat(depth);
  switch (node.kind) {
    case "text": return `${pad}${JSON.stringify(node.value)}`;
    case "expression": return `${pad}{${node.binding.code}}`;
    case "slot": return `${pad}{props.${node.name || "children"}}`;
    case "fragment": return `${pad}<>{\n${renderChildren(node.children, depth + 1)}\n${pad}}</>`;
    case "element": {
      const attrs = (node.attributes || []).map(attribute).join(" ");
      const opening = attrs ? `<${node.tag} ${attrs}` : `<${node.tag}`;
      if (!node.children?.length) return `${pad}${opening} />`;
      return `${pad}${opening}>\n${renderChildren(node.children, depth + 1)}\n${pad}</${node.tag}>`;
    }
    case "component": {
      const attrs = (node.attributes || []).map(attribute).join(" ");
      const opening = attrs ? `<${node.name} ${attrs}` : `<${node.name}`;
      if (!node.children?.length && !node.slots) return `${pad}${opening} />`;
      const slotChildren = Object.entries(node.slots || {}).map(([name, children]) => `${pad}  <${name}>{\n${renderChildren(children, depth + 2)}\n${pad}  }</${name}>`).join("\n");
      const content = [renderChildren(node.children, depth + 1), slotChildren].filter(Boolean).join("\n");
      return `${pad}${opening}>\n${content}\n${pad}</${node.name}>`;
    }
    case "conditional": {
      const thenCode = renderChildren(node.then, depth + 2);
      const otherwise = node.otherwise?.length ? renderChildren(node.otherwise, depth + 2) : `${"  ".repeat(depth + 2)}null`;
      return `${pad}{${node.condition.code} ? <>\n${thenCode}\n${pad}  </> : <>\n${otherwise}\n${pad}  </>}`;
    }
    case "loop": {
      const index = node.indexName || "index";
      return `${pad}{${node.collection.code}.map((${node.itemName}, ${index}) => (\n${pad}  <>\n${renderChildren(node.children, depth + 2)}\n${pad}  </>\n${pad}))}`;
    }
  }
}

export function generateReact(context: GenerationContext): GenerationResult {
  const component = context.component;
  const props = component.props.length ? component.props.map((prop) => `  ${prop.name}${prop.optional ? "?" : ""}: ${prop.type || "unknown"};`).join("\n") : "  [key: string]: unknown;";
  const stateImports = component.state.length ? ", { " + component.state.map(() => "useState").join(", ") + " }" : "";
  const stateLines = component.state.map((state) => `  const [${state.name}, set${state.name[0].toUpperCase()}${state.name.slice(1)}] = useState(${state.initialValue});`).join("\n");
  const imports = component.imports.map((item) => `import ${item.typeOnly ? "type " : ""}{ ${item.names.join(", ")} } from "${item.source}";`).join("\n");
  const source = `${imports}${imports ? "\n" : ""}import React${stateImports} from "react";\n\nexport interface ${component.name}Props {\n${props}\n}\n\nexport default function ${component.name}(props: ${component.name}Props) {\n${stateLines}${stateLines ? "\n" : ""}  return (\n${renderNode(component.root, 2)}\n  );\n}\n`;
  return { target: "react", files: [{ path: `${component.name}.tsx`, contents: source, kind: "component" }], diagnostics: [] };
}

export const reactTarget: CompilerTargetDefinition = { name: "react", generate: generateReact };

export function createReactCompiler(): TargetRegistry {
  const registry = new TargetRegistry();
  registry.register(reactTarget);
  return registry;
}

export { compileComponent };
export type { ComponentIR, IRBinding } from "@designos/compiler-core";
