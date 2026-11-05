import type { CompilerTargetDefinition, GenerationContext, GenerationResult, IRAttribute, IRNode } from "@designos/compiler-core";
import { TargetRegistry, compileComponent } from "@designos/compiler-core";

function escape(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

function attribute(attribute: IRAttribute): string {
  if (attribute.binding?.kind === "spread") return `v-bind="${escape(attribute.binding.code)}"`;
  if (attribute.binding?.kind === "event") return `@${attribute.binding.eventName || attribute.name}="${escape(attribute.binding.code)}"`;
  if (attribute.binding) return `:${attribute.name}="${escape(attribute.binding.code)}"`;
  return `${attribute.name}="${escape(attribute.value || "")}"`;
}

function renderChildren(children: IRNode[] | undefined, depth: number): string {
  return (children || []).map((child) => renderNode(child, depth)).join("\n");
}

function renderNode(node: IRNode, depth = 2): string {
  const pad = "  ".repeat(depth);
  switch (node.kind) {
    case "text": return `${pad}${node.value}`;
    case "expression": return `${pad}{{ ${node.binding.code} }}`;
    case "slot": return `${pad}<slot name="${node.name || "default"}" />`;
    case "fragment": return `${pad}<template>\n${renderChildren(node.children, depth + 1)}\n${pad}</template>`;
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
      const slotChildren = Object.entries(node.slots || {}).map(([name, children]) => `${pad}  <template #${name}>\n${renderChildren(children, depth + 2)}\n${pad}  </template>`).join("\n");
      const content = [renderChildren(node.children, depth + 1), slotChildren].filter(Boolean).join("\n");
      return `${pad}${opening}>\n${content}\n${pad}</${node.name}>`;
    }
    case "conditional": {
      const thenCode = renderChildren(node.then, depth + 1);
      const otherwise = node.otherwise?.length ? `\n${pad}<template v-else>\n${renderChildren(node.otherwise, depth + 2)}\n${pad}</template>` : "";
      return `${pad}<template v-if="${escape(node.condition.code)}">\n${thenCode}\n${pad}</template>${otherwise}`;
    }
    case "loop": {
      const index = node.indexName || "index";
      return `${pad}<template v-for="(${node.itemName}, ${index}) in ${escape(node.collection.code)}" :key="${index}">\n${renderChildren(node.children, depth + 1)}\n${pad}</template>`;
    }
  }
}

export function generateVue(context: GenerationContext): GenerationResult {
  const component = context.component;
  const imports = component.imports.map((item) => `import ${item.typeOnly ? "type " : ""}{ ${item.names.join(", ")} } from "${item.source}";`).join("\n");
  const props = component.props.length ? `const props = defineProps<{\n${component.props.map((prop) => `  ${prop.name}${prop.optional ? "?" : ""}: ${prop.type || "unknown"};`).join("\n")}\n}>();` : "const props = defineProps<Record<string, unknown>>();";
  const state = component.state.map((item) => `const ${item.name} = ref(${item.initialValue});`).join("\n");
  const script = [imports, imports ? "" : undefined, "import { ref } from \"vue\";", props, state].filter(Boolean).join("\n");
  const source = `<script setup lang="ts">\n${script}\n</script>\n\n<template>\n${renderNode(component.root, 1)}\n</template>\n`;
  return { target: "vue", files: [{ path: `${component.name}.vue`, contents: source, kind: "component" }], diagnostics: [] };
}

export const vueTarget: CompilerTargetDefinition = { name: "vue", generate: generateVue };

export function createVueCompiler(): TargetRegistry {
  const registry = new TargetRegistry();
  registry.register(vueTarget);
  return registry;
}

export { compileComponent };
export type { ComponentIR } from "@designos/compiler-core";
