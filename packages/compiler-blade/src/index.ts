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
import type { MitosisComponent } from "@builder.io/mitosis/types";

function parenthesizeTernary(expression: string): string {
  let depth = 0;
  let question = -1;
  let quote: string | null = null;
  for (let index = 0; index < expression.length; index += 1) {
    const character = expression[index];
    if (quote) {
      if (character === quote && expression[index - 1] !== "\\") quote = null;
      continue;
    }
    if (character === "'" || character === '"') {
      quote = character;
      continue;
    }
    if (character === "(") {
      depth += 1;
      continue;
    }
    if (character === ")") {
      depth -= 1;
      continue;
    }
    if (depth === 0 && character === "?" && question < 0) {
      question = index;
      break;
    }
  }
  if (question < 0) return expression;

  depth = 0;
  let nested = 0;
  quote = null;
  for (let index = question + 1; index < expression.length; index += 1) {
    const character = expression[index];
    if (quote) {
      if (character === quote && expression[index - 1] !== "\\") quote = null;
      continue;
    }
    if (character === "'" || character === '"') {
      quote = character;
      continue;
    }
    if (character === "(") depth += 1;
    if (character === ")") depth -= 1;
    if (depth === 0 && character === "?") nested += 1;
    if (depth === 0 && character === ":") {
      if (nested > 0) {
        nested -= 1;
        continue;
      }
      return `(${parenthesizeTernary(expression.slice(0, question).trim())} ? ${parenthesizeTernary(expression.slice(question + 1, index).trim())} : ${parenthesizeTernary(expression.slice(index + 1).trim())})`;
    }
  }
  return expression;
}

function phpExpression(code: string, variables: Set<string> = new Set()): string {
  let expression = code.trim()
    .replace(/`tier-\$\{([^{}]+)\}`/g, (_match, inner: string) => `(\"tier-\" . (${phpExpression(inner, variables)}))`)
    .replace(/`([^`]*)`/g, (_match, body: string) => {
      const parts = body.split(/(\$\{[^}]+\})/g).filter(Boolean).map((part) => {
        if (part.startsWith("${") && part.endsWith("}")) {
          return `(${phpExpression(part.slice(2, -1), variables)})`;
        }
        return JSON.stringify(part);
      });
      return parts.join(" . ") || '""';
    })
    .trim()
    .replace(/\bprops\.([A-Za-z_$][\w$]*)/g, "$props['$1']")
    .replace(/\bstate\.([A-Za-z_$][\w$]*)/g, "$state['$1']")
    .replace(/(\$[A-Za-z_$][\w$]*(?:\['[^']+'\])*)\?\.\[((?:\$[A-Za-z_$][\w$]*)(?:\['[^']+'\])*)\]\?\.([A-Za-z_$][\w$]*)/g, (_match, object: string, index: string, property: string) => `(${object}[${index}]['${property}'] ?? null)`)
    .replace(/(\$[A-Za-z_$][\w$]*(?:\['[^']+'\])*)\?\.\[(\d+)\]\?\.([A-Za-z_$][\w$]*)/g, (_match, object: string, index: string, property: string) => `(${object}[${index}]['${property}'] ?? null)`)
    .replace(/(\$[A-Za-z_$][\w$]*(?:\['[^']+'\])*)\?\.\[(\d+)\]/g, (_match, object: string, index: string) => `(${object}[${index}] ?? null)`)
    .replace(/(\$[A-Za-z_$][\w$]*(?:\['[^']+'\])*)\?\.([A-Za-z_$][\w$]*)/g, (_match, object: string, property: string) => `(${object}['${property}'] ?? null)`)
    .replace(/\bMath\.min\(/g, "min(")
    .replace(/\bMath\.max\(/g, "max(")
    .replace(/\b([A-Za-z_$][\w$]*)\.([A-Za-z_$][\w$]*)\?\.includes\(([^)]+)\)/g, (_match, object: string, property: string, value: string) => `in_array(${value}, ($${object}['${property}'] ?? []), true)`)
    .replace(/(\([^()]+\)|\$[A-Za-z_$][\w$]*(?:\['[^']+'\])*)\?\.includes\(([^)]+)\)/g, "in_array($2, $1 ?? [], true)")
    .replace(/(\([^()]+\)|\$[A-Za-z_$][\w$]*(?:\['[^']+'\])*)\.length\b/g, "count($1)")
    .replace(/\b([A-Za-z_$][\w$]*)\.([A-Za-z_$][\w$]*)\(\)/g, (_match, name: string, method: string) => {
      if (method === "toLowerCase") return `strtolower($${name})`;
      if (method === "toUpperCase") return `strtoupper($${name})`;
      return `$${name}['${method}']()`;
    })
    .replace(/\b([A-Za-z_$][\w$]*)\.([A-Za-z_$][\w$]*)\b/g, (_match, name: string, property: string) => `($${name}['${property}'] ?? null)`)
    .replace(/\btrue\b/g, "true")
    .replace(/\bfalse\b/g, "false")
    .replace(/\bnull\b/g, "null")
    .replace(/\s\|\|\s/g, " ?? ")
    .replace(/\.charAt\(0\)/g, "");
  for (const variable of variables) {
    expression = expression.replace(new RegExp(`(?<![$\\w])${variable}\\b`, "g"), `$${variable}`);
  }
  expression = expression.replace(/\$(props|state)\['([^']+)'\]/g, (_match, scope: string, property: string) => `($${scope}['${property}'] ?? null)`);
  return parenthesizeTernary(expression);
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
      const projected = name === "default" ? `@elseif (!empty($children)) {!! implode('', $children) !!} ` : "";
      return `@if (!empty($slots['${name}'])) {!! $slots['${name}'] !!} ${projected}@else ${fallback} @endif`;
    }
    case "fragment":
      return node.children.map((child, index) => renderNode(child, diagnostics, `${path}.children[${index}]`)).join("");
    case "conditional": {
      const condition = bindingExpression(node.condition, `${path}.condition`, diagnostics);
      const thenOutput = node.then.map((child, index) => renderNode(child, diagnostics, `${path}.then[${index}]`)).join("");
      const otherwise = node.otherwise?.map((child, index) => renderNode(child, diagnostics, `${path}.otherwise[${index}]`)).join("");
      return `@if (${condition})\n${thenOutput}\n${otherwise ? `@else\n${otherwise}\n@endif` : "@endif"}\n`;
    }
    case "loop": {
      const collection = bindingExpression(node.collection, `${path}.collection`, diagnostics);
      const body = node.children.map((child, index) => renderNode(child, diagnostics, `${path}.children[${index}]`)).join("");
      const index = node.indexName ? `, $${node.indexName}` : "";
      return `@foreach (${collection} as ${node.indexName ? `$${node.indexName} => ` : ""}$${node.itemName})\n${body}\n@endforeach\n`;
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
    "@php($children = $children ?? [])",
    renderNode(component.root, diagnostics),
    "",
  ].join("\n");
  const file: GeneratedFile = { path: `${component.name}.blade.php`, contents, kind: "component" };
  return { target: "blade", files: [file], diagnostics };
}

type MitosisNode = {
  name?: string;
  properties?: Record<string, unknown>;
  bindings?: Record<string, { code?: string; bindingType?: string }>;
  children?: MitosisNode[];
  scope?: { forName?: string; indexName?: string };
  meta?: { else?: MitosisNode };
};

function renderMitosisNode(node: MitosisNode, diagnostics: Diagnostic[], path: string, variables: Set<string> = new Set()): string {
  const name = node.name ?? "div";
  const textBinding = node.bindings?._text;
  const hasOnlyTextBinding = textBinding && Object.keys(node.bindings ?? {}).length === 1
    && Object.keys(node.properties ?? {}).length === 0
    && (node.children ?? []).length === 0;
  if (hasOnlyTextBinding) return `{{ ${phpExpression(textBinding.code ?? "null", variables)} }}`;
  if (typeof node.properties?._text === "string" && Object.keys(node.properties ?? {}).length === 1 && Object.keys(node.bindings ?? {}).length === 0) {
    return node.properties._text;
  }
  if (name === "Fragment") return (node.children ?? []).map((child, index) => renderMitosisNode(child, diagnostics, `${path}.children[${index}]`, variables)).join("");
  if (name === "Slot") {
    const slotName = typeof node.properties?.name === "string" ? node.properties.name : "default";
    const fallback = (node.children ?? []).map((child, index) => renderMitosisNode(child, diagnostics, `${path}.children[${index}]`, variables)).join("");
    const projected = slotName === "default" ? `@elseif (!empty($children)) {!! implode('', $children) !!} ` : "";
    return `@if (!empty($slots['${slotName}'])) {!! $slots['${slotName}'] !!} ${projected}@else ${fallback} @endif`;
  }
  if (name === "Show") {
    const condition = phpExpression(node.bindings?.when?.code ?? "false", variables);
    const body = (node.children ?? []).map((child, index) => renderMitosisNode(child, diagnostics, `${path}.children[${index}]`, variables)).join("");
    const otherwise = node.meta?.else
      ? renderMitosisNode(node.meta.else, diagnostics, `${path}.else`, variables)
      : "";
    return `@if (${condition})\n${body}\n${otherwise ? `@else\n${otherwise}\n` : ""}@endif\n`;
  }
  if (name === "For") {
    const collection = phpExpression(node.bindings?.each?.code ?? "[]", variables);
    const item = node.scope?.forName ?? "item";
    const index = node.scope?.indexName ? `, $${node.scope.indexName}` : "";
    const loopVariables = new Set(variables);
    loopVariables.add(item);
    if (node.scope?.indexName) loopVariables.add(node.scope.indexName);
    const body = (node.children ?? []).map((child, childIndex) => renderMitosisNode(child, diagnostics, `${path}.children[${childIndex}]`, loopVariables)).join("");
    return `@foreach (${collection} as ${node.scope?.indexName ? `$${node.scope.indexName} => ` : ""}$${item})\n${body}\n@endforeach\n`;
  }
  if (/^[A-Z]/.test(name)) {
    diagnostics.push(diagnostic("BLADE_COMPONENT_INCLUDE_LIMITED", `Nested component '${name}' is emitted as a generated view include and requires a matching compiler project registry.`, path));
    const body = (node.children ?? []).map((child, index) => renderMitosisNode(child, diagnostics, `${path}.children[${index}]`, variables)).join("");
    return `@include('designos::components.${name}', ['props' => $props, 'children' => ${JSON.stringify(body)}, 'slots' => $slots ?? []])`;
  }
  const attributes = Object.entries(node.properties ?? [])
    .filter(([key]) => key !== "_text" && key !== "name")
    .map(([key, value]) => `${key}="${String(value).replace(/"/g, "&quot;")}"`);
  for (const [key, binding] of Object.entries(node.bindings ?? {})) {
    if (key === "_text") continue;
    if (binding.bindingType === "function" || key.startsWith("on")) {
      diagnostics.push(diagnostic("BLADE_EVENT_UNSUPPORTED", `Blade output cannot preserve browser event binding '${key}'.`, `${path}.bindings.${key}`));
      continue;
    }
    if (key === "style" && binding.code) {
      const declarations = [...binding.code.matchAll(/([A-Za-z-]+)\s*:\s*["']([^"']+)["']/g)].map((match) => `${match[1]}: ${match[2]}`);
      if (declarations.length > 0) {
        attributes.push(`style="${declarations.join("; ")}"`);
        continue;
      }
      diagnostics.push(diagnostic("BLADE_STYLE_BINDING_LIMITED", "Blade output omitted a dynamic style object that could not be reduced to static declarations.", `${path}.bindings.style`));
      continue;
    }
    attributes.push(`${key}="{{ ${phpExpression(binding.code ?? "null", variables)} }}"`);
  }
  const text = typeof node.properties?._text === "string" ? node.properties._text : undefined;
  const children = text ?? (node.children ?? []).map((child, index) => renderMitosisNode(child, diagnostics, `${path}.children[${index}]`, variables)).join("");
  const opening = attributes.length ? `<${name} ${attributes.join(" ")}>` : `<${name}>`;
  const voidElement = ["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"].includes(name);
  return voidElement ? opening : `${opening}${children}</${name}>`;
}

export function generateBladeMitosis(component: MitosisComponent): GenerationResult {
  const diagnostics: Diagnostic[] = [];
  const source = component as unknown as { name: string; children?: MitosisNode[]; state?: Record<string, unknown>; hooks?: { onMount?: unknown[]; onEvent?: unknown[] } };
  if (source.state && Object.keys(source.state).length > 0) diagnostics.push(diagnostic("BLADE_STATE_UNSUPPORTED", `Component '${source.name}' declares client state; Blade output preserves only server-renderable markup.`));
  if ((source.hooks?.onMount?.length ?? 0) > 0 || (source.hooks?.onEvent?.length ?? 0) > 0) diagnostics.push(diagnostic("BLADE_HOOK_UNSUPPORTED", `Component '${source.name}' declares client lifecycle or event hooks that Blade cannot preserve.`));
  const contents = [
    "{{-- Generated by @designos/compiler-blade. Do not edit directly. --}}",
    "@php($props = $props ?? [])",
    "@php($slots = $slots ?? [])",
    "@php($children = $children ?? [])",
    (source.children ?? []).map((node, index) => renderMitosisNode(node, diagnostics, `source.children[${index}]`)).join(""),
    "",
  ].join("\n");
  return { target: "blade", files: [{ path: `${source.name}.blade.php`, contents, kind: "component" }], diagnostics };
}

export const bladeTarget: CompilerTargetDefinition = {
  name: "blade",
  generate: generateBladeTarget,
  generateMitosis: generateBladeMitosis,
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
