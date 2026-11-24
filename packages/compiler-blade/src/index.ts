import {
  TargetRegistry,
  type ComponentIR,
  type Diagnostic,
  type GenerationContext,
  type GenerationResult,
  type GeneratedFile,
  type IRAttribute,
  type IRBinding,
  type IRNode,
  type CompilerProjectRegistryEntry,
} from "@designos/compiler-core";
import type { CompilerTargetDefinition } from "@designos/compiler-core";

function phpExpression(code: string): string {
  return code
    .trim()
    .replace(/\bprops\.([A-Za-z_$][\w$]*)/g, "$props['$1']")
    .replace(/\bstate\.([A-Za-z_$][\w$]*)/g, "$state['$1']")
    .replace(/\btrue\b/g, "true")
    .replace(/\bfalse\b/g, "false")
    .replace(/\bnull\b/g, "null");
}

function diagnostic(code: string, message: string, path?: string, severity: Diagnostic["severity"] = "warning"): Diagnostic {
  return { severity, code, message, ...(path ? { path } : {}) };
}

function bindingExpression(binding: IRBinding, path: string, diagnostics: Diagnostic[]): string {
  if (binding.kind === "event") {
    diagnostics.push(diagnostic("BLADE_EVENT_UNSUPPORTED", "Blade output cannot preserve browser event bindings without a client runtime.", path));
  }
  if (binding.kind === "spread") {
    diagnostics.push(diagnostic("BLADE_SPREAD_UNSUPPORTED", "Blade output does not emit dynamic spread bindings in the initial target subset.", path));
  }
  return phpExpression(binding.code);
}

function renderAttribute(attribute: IRAttribute, index: number, diagnostics: Diagnostic[]): string {
  if (!attribute.binding) {
    return attribute.value === undefined ? attribute.name : `${attribute.name}="${attribute.value.replace(/"/g, "&quot;")}"`;
  }
  if (attribute.binding.kind === "event" || attribute.binding.kind === "spread") {
    bindingExpression(attribute.binding, `root.attributes[${index}]`, diagnostics);
    return "";
  }
  return `${attribute.name}="{{ ${bindingExpression(attribute.binding, `root.attributes[${index}]`, diagnostics)} }}"`;
}

function renderNode(node: IRNode, diagnostics: Diagnostic[], path = "root"): string {
  switch (node.kind) {
    case "text":
      return node.value;
    case "expression":
      return `{{ ${bindingExpression(node.binding, path, diagnostics)} }}`;
    case "slot": {
      const name = node.name ?? "default";
      const fallback = node.fallback?.map((child, index) => renderNode(child, diagnostics, `${path}.fallback[${index}]`)).join("") ?? "";
      return `@if (!empty($slots['${name}'])) {!! $slots['${name}'] !!} @else ${fallback} @endif`;
    }
    case "fragment":
      return node.children.map((child, index) => renderNode(child, diagnostics, `${path}.children[${index}]`)).join("");
    case "conditional": {
      const condition = bindingExpression(node.condition, `${path}.condition`, diagnostics);
      const thenOutput = node.then.map((child, index) => renderNode(child, diagnostics, `${path}.then[${index}]`)).join("");
      const otherwise = node.otherwise?.map((child, index) => renderNode(child, diagnostics, `${path}.otherwise[${index}]`)).join("");
      return `@if (${condition})${thenOutput}${otherwise ? `@else${otherwise}@endif` : "@endif"}`;
    }
    case "loop": {
      const collection = bindingExpression(node.collection, `${path}.collection`, diagnostics);
      const body = node.children.map((child, index) => renderNode(child, diagnostics, `${path}.children[${index}]`)).join("");
      const index = node.indexName ? `, $${node.indexName}` : "";
      return `@foreach (${collection} as $${node.itemName}${index})${body}@endforeach`;
    }
    case "component": {
      diagnostics.push(diagnostic("BLADE_COMPONENT_INCLUDE_LIMITED", `Nested component '${node.name}' is emitted as a generated view include and requires a matching compiler project registry.`));
      const props = (node.attributes ?? [])
        .filter((attribute) => attribute.binding?.kind !== "event" && attribute.binding?.kind !== "spread")
        .map((attribute, index) => {
          const value = attribute.binding
            ? bindingExpression(attribute.binding, `${path}.attributes[${index}]`, diagnostics)
            : JSON.stringify(attribute.value ?? true);
          return `'${attribute.name.replace(/'/g, "\\'")}' => ${value}`;
        });
      const children = (node.children ?? []).map((child, index) => renderNode(child, diagnostics, `${path}.children[${index}]`)).join("");
      return `@include('designos::components.${node.name}', ['props' => [${props.join(", ")}], 'children' => ${JSON.stringify(children)}, 'slots' => $slots ?? []])`;
    }
    case "element": {
      const attributes = (node.attributes ?? []).map((attribute, index) => renderAttribute(attribute, index, diagnostics)).filter(Boolean).join(" ");
      const children = (node.children ?? []).map((child, index) => renderNode(child, diagnostics, `${path}.children[${index}]`)).join("");
      const opening = attributes ? `<${node.tag} ${attributes}>` : `<${node.tag}>`;
      const voidElement = ["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"].includes(node.tag);
      return voidElement ? opening : `${opening}${children}</${node.tag}>`;
    }
  }
}

function generateBladeTarget(context: GenerationContext): GenerationResult {
  const component = context.component;
  const diagnostics: Diagnostic[] = [];
  if (component.state.length > 0) {
    diagnostics.push(diagnostic("BLADE_STATE_UNSUPPORTED", `Component '${component.name}' declares client state; Blade output preserves only server-renderable markup.`));
  }
  const contents = [
    "{{-- Generated by @designos/compiler-blade. Do not edit directly. --}}",
    "@php($props = $props ?? [])",
    "@php($slots = $slots ?? [])",
    renderNode(component.root, diagnostics),
    "",
  ].join("\n");
  const file: GeneratedFile = { path: `${component.name}.blade.php`, contents, kind: "component" };
  return { target: "blade", files: [file], diagnostics };
}

export const bladeTarget: CompilerTargetDefinition = {
  name: "blade",
  generate: generateBladeTarget,
  generateProjectRegistry(entries: CompilerProjectRegistryEntry[]): GeneratedFile {
    const components = Object.fromEntries(entries.map((entry) => [entry.type, `designos::${entry.modulePath.replace(/\\/g, "/").replace(/\.blade\.php$/, "")}`]));
    return { path: "components.json", contents: `${JSON.stringify(components, null, 2)}\n`, kind: "metadata" };
  },
};

export function generateBlade(context: GenerationContext): GenerationResult {
  return generateBladeTarget(context);
}

export function createBladeCompiler(): TargetRegistry {
  const registry = new TargetRegistry();
  registry.register(bladeTarget);
  return registry;
}

export { compileComponent, compileProject, TargetRegistry } from "@designos/compiler-core";
export type { ComponentIR, Diagnostic, GenerationContext, GenerationResult } from "@designos/compiler-core";
