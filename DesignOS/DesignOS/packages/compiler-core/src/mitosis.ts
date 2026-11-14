import {
  componentToAlpine,
  componentToBuilder,
  componentToAngular,
  componentToCustomElement,
  componentToHtml,
  componentToLiquid,
  componentToLit,
  componentToMarko,
  componentToMitosis,
  componentToPreact,
  componentToQwik,
  componentToReact,
  componentToReactNative,
  componentToRsc,
  componentToSolid,
  componentToStencil,
  componentToSvelte,
  componentToSwift,
  componentToTaro,
  componentToTemplate,
  componentToVue,
} from "@builder.io/mitosis";
import type { MitosisComponent } from "@builder.io/mitosis/types";
import { TargetRegistry } from "./index";
import type { ComponentIR, CompilerProjectRegistryEntry, Diagnostic, GeneratedFile, GenerationContext, GenerationResult, IRAttribute, IRNode } from "./index";

export const mitosisTargets = [
  "alpine", "angular", "builder", "customElement", "html", "liquid", "lit", "marko", "mitosis",
  "preact", "qwik", "react", "reactNative", "rsc", "solid", "stencil", "svelte",
  "swift", "taro", "template", "vue", "webcomponent",
] as const;
export type MitosisTarget = (typeof mitosisTargets)[number];
export interface MitosisTargetCapability {
  generation: "smoke-tested";
  semanticParity: "unverified";
  sourceMaps: "unverified";
  diagnostics: "partial";
}
export const mitosisTargetCapabilities: Readonly<Record<MitosisTarget, MitosisTargetCapability>> = Object.freeze(
  Object.fromEntries(mitosisTargets.map((target) => [target, Object.freeze({
    generation: "smoke-tested" as const,
    semanticParity: "unverified" as const,
    sourceMaps: "unverified" as const,
    diagnostics: "partial" as const,
  })])) as Record<MitosisTarget, MitosisTargetCapability>,
);
type MNode = Record<string, any>;
type MComponent = Record<string, any>;

const propTypeTargets = new Set<MitosisTarget>(["preact", "qwik", "react", "reactNative", "rsc", "solid", "taro"]);
const stateTypeTargets = new Set<MitosisTarget>(["angular", "preact", "react", "reactNative", "rsc", "taro"]);

function createComponentPropType(component: ComponentIR): { name: string; declaration: string } | undefined {
  if (!component.props.some((prop) => typeof prop.type === "string" && prop.type.trim())) return undefined;

  const importedNames = new Set(component.imports.flatMap((item) => item.names));
  const componentName = component.name.replace(/[^A-Za-z0-9_$]/g, "_");
  let name = `__DesignOS_${componentName}_Props`;
  while (importedNames.has(name)) name = `_${name}`;

  const properties = component.props.map((prop) => {
    const propertyName = /^[$A-Z_a-z][$\w]*$/.test(prop.name) ? prop.name : JSON.stringify(prop.name);
    const optional = prop.optional || prop.defaultValue !== undefined ? "?" : "";
    const type = typeof prop.type === "string" && prop.type.trim() ? prop.type.trim() : "any";
    return `  ${propertyName}${optional}: ${type};`;
  });

  return { name, declaration: `type ${name} = {\n${properties.join("\n")}\n};` };
}

function toMitosisNode(node: IRNode): MNode {
  const base: MNode = { "@type": "@builder.io/mitosis/node", name: "div", meta: {}, scope: {}, properties: {}, bindings: {}, children: [] };
  if (node.kind === "text") {
    base.properties._text = node.value;
  } else if (node.kind === "expression") {
    base.bindings._text = { code: node.binding.code, type: "single", bindingType: "expression" };
  } else if (node.kind === "slot") {
    base.name = "Slot";
    if (node.name) base.properties.name = node.name;
    if (node.fallback) base.children = node.fallback.map((child) => toMitosisNode(child));
  } else if (node.kind === "fragment") {
    base.name = "Fragment";
    base.children = node.children.map((child) => toMitosisNode(child));
  } else if (node.kind === "conditional") {
    base.name = "Show";
    base.bindings.when = { code: node.condition.code, type: "single", bindingType: "expression" };
    base.children = node.then.map((child) => toMitosisNode(child));
    if (node.otherwise?.length) {
      base.meta.else = toMitosisNode({ kind: "fragment", children: node.otherwise });
    }
  } else if (node.kind === "loop") {
    base.name = "For";
    base.scope = { forName: node.itemName, indexName: node.indexName, collectionName: undefined };
    base.bindings.each = { code: node.collection.code, type: "single", bindingType: "expression" };
    base.children = node.children.map((child) => toMitosisNode(child));
  } else {
    base.name = node.kind === "element" ? node.tag : node.name;
    base.children = (node.children ?? []).map((child) => toMitosisNode(child));
    for (const attribute of node.attributes ?? []) applyAttribute(base, attribute);
    if (node.kind === "component" && node.slots) {
      const { default: defaultSlot, ...namedSlots } = node.slots;
      if (defaultSlot) base.children.push(...defaultSlot.map((child) => toMitosisNode(child)));
      if (Object.keys(namedSlots).length) {
        base.slots = Object.fromEntries(Object.entries(namedSlots).map(([name, children]) => [name, toMitosisSlotChildren(children)]));
      }
    }
  }
  return base;
}

function toMitosisSlotChildren(children: IRNode[]): MNode[] {
  const nodes = children.length === 1 && children[0].kind === "fragment" ? children[0].children : children;
  if (nodes.length === 1 && nodes[0].kind === "text") {
    const child = nodes[0];
    const node = toMitosisNode(child);
    node.properties._text = JSON.stringify(child.value);
    return [node];
  }
  return nodes.map((child) => toMitosisNode(child));
}

function applyAttribute(node: MNode, attribute: IRAttribute): void {
  if (!attribute.binding) {
    if (attribute.value !== undefined) node.properties[attribute.name] = attribute.value;
    return;
  }
  const binding = attribute.binding;
  const eventName = binding.eventName ?? attribute.name;
  const key = binding.kind === "event" && !eventName.startsWith("on")
    ? `on${eventName.charAt(0).toUpperCase()}${eventName.slice(1)}`
    : attribute.name;
  node.bindings[key] = {
    code: binding.code,
    type: binding.kind === "spread" ? "spread" : "single",
    ...(binding.kind === "spread" ? { spreadType: "normal" } : { bindingType: binding.kind === "event" ? "function" : "expression" }),
    ...(binding.parameters ? { arguments: binding.parameters } : {}),
  };
}
export function componentIRToMitosis(component: ComponentIR): MComponent {
  const imports = component.imports.map((item) => ({
    path: item.source,
    imports: Object.fromEntries(item.names.map((name) => [name, name])),
    ...(item.typeOnly ? { importKind: "type" } : {}),
  }));
  const propType = createComponentPropType(component);
  return {
    "@type": "@builder.io/mitosis/component",
    name: component.name,
    imports,
    exports: {},
    inputs: component.props.map((prop) => ({ name: prop.name, defaultValue: prop.defaultValue })),
    props: Object.fromEntries(component.props.map((prop) => [prop.name, { propertyType: "normal", optional: !!prop.optional || prop.defaultValue !== undefined }])),
    defaultProps: Object.fromEntries(component.props.filter((prop) => prop.defaultValue !== undefined).map((prop) => [prop.name, { type: "property", code: JSON.stringify(prop.defaultValue) }])),
    state: Object.fromEntries(component.state.map((item) => [item.name, {
      type: "property",
      code: item.initialValue,
      ...(typeof item.type === "string" && item.type.trim() ? { typeParameter: item.type.trim() } : {}),
    }])),
    meta: { ...(component.metadata ?? {}) },
    refs: {},
    context: { get: {}, set: {} },
    hooks: { onMount: [], onEvent: [] },
    children: component.root.kind === "fragment" ? component.root.children.map((node) => toMitosisNode(node)) : [toMitosisNode(component.root)],
    subComponents: [],
    ...(component.styles ? { style: component.styles } : {}),
    ...(propType ? { types: [propType.declaration], propsTypeRef: propType.name } : {}),
  };
}

function normalizeReactNativeFragmentLinks(component: MComponent): void {
  const visit = (node: MNode): void => {
    const href = node.properties?.href;
    if (typeof href === "string" && href.startsWith("#")) {
      delete node.properties.href;
      node.bindings ??= {};
      node.bindings.href = {
        code: JSON.stringify(href),
        type: "single",
        bindingType: "expression",
      };
    }

    if (Array.isArray(node.children)) node.children.forEach(visit);
    if (node.slots && typeof node.slots === "object") {
      for (const children of Object.values(node.slots) as MNode[][]) children.forEach(visit);
    }
  };

  if (Array.isArray(component.children)) component.children.forEach(visit);
}

const generators: Record<MitosisTarget, (component: MComponent, options: Record<string, unknown>) => unknown> = {
  alpine: (c, o) => componentToAlpine(o as any)({ component: c as any }),
  builder: (c, o) => componentToBuilder(o as any)({ component: c as any }),
  angular: (c, o) => componentToAngular(o as any)({ component: c as any }),
  customElement: (c, o) => componentToCustomElement(o as any)({ component: c as any }),
  html: (c, o) => componentToHtml(o as any)({ component: c as any }),
  liquid: (c, o) => componentToLiquid(o as any)({ component: c as any }),
  lit: (c, o) => componentToLit(o as any)({ component: c as any }),
  marko: (c, o) => componentToMarko(o as any)({ component: c as any }),
  mitosis: (c, o) => componentToMitosis(o as any)({ component: c as any }),
  preact: (c, o) => componentToPreact(o as any)({ component: c as any }),
  qwik: (c, o) => componentToQwik(o as any)({ component: c as any }),
  react: (c, o) => componentToReact(o as any)({ component: c as any }),
  reactNative: (c, o) => componentToReactNative(o as any)({ component: c as any }),
  rsc: (c, o) => componentToRsc(o as any)({ component: c as any }),
  solid: (c, o) => componentToSolid(o as any)({ component: c as any }),
  stencil: (c, o) => componentToStencil(o as any)({ component: c as any }),
  svelte: (c, o) => componentToSvelte(o as any)({ component: c as any }),
  swift: (c, o) => componentToSwift(o as any)({ component: c as any }),
  taro: (c, o) => componentToTaro(o as any)({ component: c as any }),
  template: (c, o) => componentToTemplate(o as any)({ component: c as any }),
  vue: (c, o) => componentToVue(o as any)({ component: c as any }),
  webcomponent: (c, o) => componentToCustomElement(o as any)({ component: c as any }),
};

const siblingElseTargets = new Set<MitosisTarget>(["alpine", "customElement", "html", "swift", "template", "webcomponent"]);
const nativeSlotProjectionTargets = new Set<MitosisTarget>([
  "alpine", "angular", "customElement", "html", "liquid", "lit", "marko", "qwik", "stencil", "svelte", "template", "vue", "webcomponent",
]);
const nativeSlotOutletTargets = new Set<MitosisTarget>(["alpine", "customElement", "html", "liquid", "lit", "stencil", "template", "webcomponent"]);
const eventlessTargets = new Set<MitosisTarget>(["liquid", "template"]);
const nativePropDefaultTargets = new Set<MitosisTarget>(["angular", "preact", "react", "reactNative", "rsc", "stencil", "svelte", "taro", "vue"]);
const expressionPropDefaultTargets = new Set<MitosisTarget>(["alpine", "builder", "customElement", "html", "lit", "marko", "mitosis", "solid", "template", "webcomponent"]);
const swiftTextTags = new Set(["span", "p", "h1", "h2", "h3", "h4", "h5", "h6"]);

function swiftPrimitiveType(type: unknown): "string" | "number" | "boolean" | undefined {
  if (typeof type !== "string") return undefined;
  switch (type.trim().toLowerCase()) {
    case "string": return "string";
    case "number": return "number";
    case "boolean":
    case "bool": return "boolean";
    default: return undefined;
  }
}

function swiftDefaultLiteral(type: unknown, value: unknown): string | undefined {
  const normalizedType = swiftPrimitiveType(type);
  if (normalizedType === "string" && typeof value === "string") {
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)) return undefined;
    const escaped = value.replace(/\\/g, "\\\\").replace(/"/g, "\\\"").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t");
    return `"${escaped}"`;
  }
  if (normalizedType === "number" && typeof value === "number" && Number.isFinite(value)) return String(value);
  if (normalizedType === "boolean" && typeof value === "boolean") return String(value);
  return undefined;
}

function applySwiftPropTypes(component: MComponent, props: ComponentIR["props"]): void {
  for (const prop of props) {
    const type = swiftPrimitiveType(prop.type);
    if (type && component.props?.[prop.name]) component.props[prop.name].propertyType = type;
  }
}

function hasNamedComponentSlots(node: IRNode): boolean {
  if (node.kind === "component" && Object.keys(node.slots ?? {}).some((name) => name !== "default")) return true;
  if (node.kind === "conditional") return node.then.some(hasNamedComponentSlots) || (node.otherwise ?? []).some(hasNamedComponentSlots);
  if (node.kind === "loop" || node.kind === "fragment") return node.children.some(hasNamedComponentSlots);
  if (node.kind === "slot") return (node.fallback ?? []).some(hasNamedComponentSlots);
  if (node.kind === "element") return (node.children ?? []).some(hasNamedComponentSlots);
  if (node.kind === "component") return (node.children ?? []).some(hasNamedComponentSlots)
    || Object.values(node.slots ?? {}).some((children) => children.some(hasNamedComponentSlots));
  return false;
}

function hasUnsupportedNamedComponentSlots(node: IRNode, target: MitosisTarget): boolean {
  if (target === "swift") return hasNamedComponentSlots(node);
  if (target === "solid" && node.kind === "component") {
    const hasUnsupportedSlot = Object.entries(node.slots ?? {}).some(([name, children]) => {
      if (name === "default") return false;
      return children.length !== 1 || (children[0]?.kind !== "text" && children[0]?.kind !== "expression");
    });
    if (hasUnsupportedSlot) return true;
  }
  if (node.kind === "conditional") return node.then.some((child) => hasUnsupportedNamedComponentSlots(child, target))
    || (node.otherwise ?? []).some((child) => hasUnsupportedNamedComponentSlots(child, target));
  if (node.kind === "loop" || node.kind === "fragment") return node.children.some((child) => hasUnsupportedNamedComponentSlots(child, target));
  if (node.kind === "slot") return (node.fallback ?? []).some((child) => hasUnsupportedNamedComponentSlots(child, target));
  if (node.kind === "element") return (node.children ?? []).some((child) => hasUnsupportedNamedComponentSlots(child, target));
  if (node.kind === "component") return (node.children ?? []).some((child) => hasUnsupportedNamedComponentSlots(child, target))
    || Object.values(node.slots ?? {}).some((children) => children.some((child) => hasUnsupportedNamedComponentSlots(child, target)));
  return false;
}

function hasUnsupportedNamedSlotOutlet(node: IRNode, target: MitosisTarget): boolean {
  if (target === "swift" && node.kind === "slot") return true;
  if (node.kind === "conditional") return node.then.some((child) => hasUnsupportedNamedSlotOutlet(child, target))
    || (node.otherwise ?? []).some((child) => hasUnsupportedNamedSlotOutlet(child, target));
  if (node.kind === "loop" || node.kind === "fragment") return node.children.some((child) => hasUnsupportedNamedSlotOutlet(child, target));
  if (node.kind === "slot") return (node.fallback ?? []).some((child) => hasUnsupportedNamedSlotOutlet(child, target));
  if (node.kind === "element") return (node.children ?? []).some((child) => hasUnsupportedNamedSlotOutlet(child, target));
  if (node.kind === "component") return (node.children ?? []).some((child) => hasUnsupportedNamedSlotOutlet(child, target))
    || Object.values(node.slots ?? {}).some((children) => children.some((child) => hasUnsupportedNamedSlotOutlet(child, target)));
  return false;
}

function hasConditionalElse(node: IRNode): boolean {
  if (node.kind === "conditional") {
    return !!node.otherwise?.length || node.then.some(hasConditionalElse) || (node.otherwise ?? []).some(hasConditionalElse);
  }
  if (node.kind === "loop" || node.kind === "fragment") return node.children.some(hasConditionalElse);
  if (node.kind === "slot") return (node.fallback ?? []).some(hasConditionalElse);
  if (node.kind === "element") return (node.children ?? []).some(hasConditionalElse);
  if (node.kind === "component") return (node.children ?? []).some(hasConditionalElse)
    || Object.values(node.slots ?? {}).some((children) => children.some(hasConditionalElse));
  return false;
}

function hasEventHandlers(node: IRNode): boolean {
  if ((node.kind === "element" || node.kind === "component") && (node.attributes ?? []).some((attribute) => attribute.binding?.kind === "event")) return true;
  if (node.kind === "conditional") return node.then.some(hasEventHandlers) || (node.otherwise ?? []).some(hasEventHandlers);
  if (node.kind === "loop" || node.kind === "fragment") return node.children.some(hasEventHandlers);
  if (node.kind === "slot") return (node.fallback ?? []).some(hasEventHandlers);
  if (node.kind === "element") return (node.children ?? []).some(hasEventHandlers);
  if (node.kind === "component") return (node.children ?? []).some(hasEventHandlers)
    || Object.values(node.slots ?? {}).some((children) => children.some(hasEventHandlers));
  return false;
}

function preservesPropDefault(target: MitosisTarget, name: string, value: unknown, propType?: unknown): boolean {
  if (nativePropDefaultTargets.has(target)) return true;
  if (target === "qwik") return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name) && serializeDefaultValue(value) !== undefined;
  if (target === "swift") return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name) && swiftDefaultLiteral(propType, value) !== undefined;
  if (target === "liquid") {
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) return false;
    return typeof value === "string" || typeof value === "boolean" || (typeof value === "number" && Number.isFinite(value));
  }
  return expressionPropDefaultTargets.has(target)
    && /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name)
    && serializeDefaultValue(value) !== undefined;
}

function serializeDefaultValue(value: unknown): string | undefined {
  try {
    const serialized = JSON.stringify(value);
    return typeof serialized === "string" ? serialized : undefined;
  } catch {
    return undefined;
  }
}

function applyExpressionPropDefaults(nodes: MNode[], props: ComponentIR["props"]): void {
  const defaults = props.flatMap((prop) => {
    if (prop.defaultValue === undefined || !/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(prop.name)) return [];
    const serialized = serializeDefaultValue(prop.defaultValue);
    return serialized === undefined ? [] : [{ name: prop.name, serialized }];
  });
  if (defaults.length === 0) return;

  const visit = (node: MNode): void => {
    for (const binding of Object.values(node.bindings ?? {}) as Array<{ code?: unknown }>) {
      if (typeof binding.code !== "string") continue;
      let code = binding.code;
      for (const { name, serialized } of defaults) {
        const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const access = `props.${name}`;
        const replacement = `(${access} === undefined ? ${serialized} : ${access})`;
        const dotReference = new RegExp(`\\bprops(?:\\?\\.|\\.)${escapedName}\\b`, "g");
        const bracketReference = new RegExp(`\\bprops\\s*\\[\\s*(['\"])${escapedName}\\1\\s*\\]`, "g");
        code = code.replace(dotReference, replacement).replace(bracketReference, replacement);
      }
      binding.code = code;
    }
    node.children?.forEach(visit);
    if (node.slots) Object.values(node.slots as Record<string, MNode[]>).forEach((children) => children.forEach(visit));
    const elseNode = node.meta?.else;
    if (elseNode && typeof elseNode === "object") visit(elseNode as MNode);
  };
  nodes.forEach(visit);
}

interface QwikPropDefaultAlias {
  name: string;
  alias: string;
  serialized: string;
}

function applyQwikPropDefaults(component: MComponent, props: ComponentIR["props"]): QwikPropDefaultAlias[] {
  const usedNames = new Set<string>([
    ...props.map((prop) => prop.name),
    ...Object.keys(component.state ?? {}),
  ]);
  const defaults = props.flatMap((prop) => {
    if (prop.defaultValue === undefined || !/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(prop.name)) return [];
    const serialized = serializeDefaultValue(prop.defaultValue);
    if (serialized === undefined) return [];
    let alias = `__designosDefault_${prop.name}`;
    let suffix = 1;
    while (usedNames.has(alias)) alias = `__designosDefault_${prop.name}_${suffix++}`;
    usedNames.add(alias);
    return [{ name: prop.name, alias, serialized }];
  });
  if (defaults.length === 0) return defaults;

  const rewrite = (source: string): string => defaults.reduce((code, { name, alias }) => {
    const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const dotReference = new RegExp(`\\bprops(?:\\?\\.|\\.)${escapedName}\\b`, "g");
    const bracketReference = new RegExp(`\\bprops\\s*\\[\\s*(['\"])${escapedName}\\1\\s*\\]`, "g");
    return code.replace(dotReference, alias).replace(bracketReference, alias);
  }, source);

  const visit = (node: MNode): void => {
    for (const binding of Object.values(node.bindings ?? {}) as Array<{ code?: unknown }>) {
      if (typeof binding.code === "string") binding.code = rewrite(binding.code);
    }
    node.children?.forEach(visit);
    if (node.slots) Object.values(node.slots as Record<string, MNode[]>).forEach((children) => children.forEach(visit));
    const elseNode = node.meta?.else;
    if (elseNode && typeof elseNode === "object") visit(elseNode as MNode);
  };
  (component.children as MNode[]).forEach(visit);
  for (const state of Object.values(component.state ?? {}) as Array<{ code?: unknown }>) {
    if (typeof state.code === "string") state.code = rewrite(state.code);
  }
  return defaults;
}

function addQwikPropDefaults(output: string, defaults: QwikPropDefaultAlias[]): string | undefined {
  if (defaults.length === 0) return output;
  const signature = /(component\$\(\s*\(\s*props(?:\s*:\s*[^)]*)?\)\s*=>\s*\{)/;
  if (!signature.test(output)) return undefined;
  const declarations = defaults
    .map(({ name, alias, serialized }) => `    const ${alias} = props.${name} === undefined ? ${serialized} : props.${name};`)
    .join("\n");
  return output.replace(signature, (match) => `${match}\n${declarations}`);
}

function applySwiftPropDefaults(nodes: MNode[], props: ComponentIR["props"]): void {
  const defaults = props.flatMap((prop) => {
    if (prop.defaultValue === undefined || !/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(prop.name)) return [];
    const literal = swiftDefaultLiteral(prop.type, prop.defaultValue);
    return literal === undefined ? [] : [{ name: prop.name, literal }];
  });
  if (defaults.length === 0) return;

  const visit = (node: MNode): void => {
    for (const binding of Object.values(node.bindings ?? {}) as Array<{ code?: unknown }>) {
      if (typeof binding.code !== "string") continue;
      let code = binding.code;
      for (const { name, literal } of defaults) {
        const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const replacement = `(props.${name} ?? ${literal})`;
        const dotReference = new RegExp(`\\bprops(?:\\?\\.|\\.)${escapedName}\\b`, "g");
        const bracketReference = new RegExp(`\\bprops\\s*\\[\\s*(['\"])${escapedName}\\1\\s*\\]`, "g");
        code = code.replace(dotReference, replacement).replace(bracketReference, replacement);
      }
      binding.code = code;
    }
    node.children?.forEach(visit);
    if (node.slots) Object.values(node.slots as Record<string, MNode[]>).forEach((children) => children.forEach(visit));
    const elseNode = node.meta?.else;
    if (elseNode && typeof elseNode === "object") visit(elseNode as MNode);
  };
  nodes.forEach(visit);
}

function addSwiftPropDefaults(output: string, props: ComponentIR["props"]): string {
  for (const prop of props) {
    if (prop.defaultValue === undefined || !/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(prop.name)) continue;
    const literal = swiftDefaultLiteral(prop.type, prop.defaultValue);
    if (literal === undefined) continue;
    const escapedName = prop.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const declaration = new RegExp(`^([\\t ]*)let\\s+${escapedName}(\\s*:[^\\n]+)$`, "m");
    output = output.replace(declaration, (_match, indent: string, annotation: string) => `${indent}var ${prop.name}${annotation} = ${literal}`);
  }
  return output;
}

function addLiquidPropDefaults(output: string, component: ComponentIR): string {
  const assignments = component.props.flatMap((prop) => {
    if (prop.defaultValue === undefined || !preservesPropDefault("liquid", prop.name, prop.defaultValue, prop.type)) return [];
    const literal = JSON.stringify(prop.defaultValue);
    if (typeof literal !== "string") return [];
    const allowFalse = prop.defaultValue === false ? ", allow_false: true" : "";
    return [`{% assign ${prop.name} = ${prop.name} | default: ${literal}${allowFalse} %}`];
  });
  return assignments.length ? `${assignments.join("\n")}\n${output}` : output;
}

function toLiquidCondition(code: string): string | undefined {
  const condition = code.replace(/\b(?:props|state)\./g, "").trim();
  const identifier = "[A-Za-z_][A-Za-z0-9_]*(?:\\.[A-Za-z_][A-Za-z0-9_]*)*";
  const literal = `(?:${identifier}|\\d+(?:\\.\\d+)?|'[^'\\\\]*'|\"[^\"\\\\]*\")`;
  if (new RegExp(`^${identifier}$`).test(condition)) return condition;
  if (new RegExp(`^${literal}\\s*(?:==|!=|>=|<=|>|<)\\s*${literal}$`).test(condition)) return condition;
  return undefined;
}

function hasUnsupportedLiquidElse(node: IRNode): boolean {
  if (node.kind === "conditional") {
    if (node.otherwise?.length && !toLiquidCondition(node.condition.code)) return true;
    return node.then.some(hasUnsupportedLiquidElse) || (node.otherwise ?? []).some(hasUnsupportedLiquidElse);
  }
  if (node.kind === "loop" || node.kind === "fragment") return node.children.some(hasUnsupportedLiquidElse);
  if (node.kind === "slot") return (node.fallback ?? []).some(hasUnsupportedLiquidElse);
  if (node.kind === "element") return (node.children ?? []).some(hasUnsupportedLiquidElse);
  if (node.kind === "component") return (node.children ?? []).some(hasUnsupportedLiquidElse)
    || Object.values(node.slots ?? {}).some((children) => children.some(hasUnsupportedLiquidElse));
  return false;
}

function lowerElseBranches(nodes: MNode[]): MNode[] {
  const lowered: MNode[] = [];
  for (const sourceNode of nodes) {
    const node: MNode = {
      ...sourceNode,
      meta: { ...(sourceNode.meta ?? {}) },
      children: Array.isArray(sourceNode.children) ? lowerElseBranches(sourceNode.children) : sourceNode.children,
      ...(sourceNode.slots ? {
        slots: Object.fromEntries(Object.entries(sourceNode.slots).map(([name, children]) => [name, lowerElseBranches(children as MNode[])])),
      } : {}),
    };
    const elseNode = node.name === "Show" ? node.meta.else as MNode | undefined : undefined;
    const condition = node.bindings?.when?.code;
    if (!elseNode || typeof condition !== "string" || !condition.trim()) {
      lowered.push(node);
      continue;
    }

    delete node.meta.else;
    const elseChildren = elseNode.name === "Fragment" && Array.isArray(elseNode.children)
      ? elseNode.children as MNode[]
      : [elseNode];
    const alternate: MNode = {
      ...node,
      bindings: {
        ...node.bindings,
        when: { ...node.bindings.when, code: `!(${condition})` },
      },
      children: lowerElseBranches(elseChildren),
    };
    lowered.push(node, alternate);
  }
  return lowered;
}

function lowerLiquidElseBranches(nodes: MNode[], baseComponent: MComponent, options: Record<string, unknown>): MNode[] {
  const lowered: MNode[] = [];
  for (const sourceNode of nodes) {
    const node: MNode = {
      ...sourceNode,
      meta: { ...(sourceNode.meta ?? {}) },
      children: Array.isArray(sourceNode.children) ? lowerLiquidElseBranches(sourceNode.children, baseComponent, options) : sourceNode.children,
      ...(sourceNode.slots ? {
        slots: Object.fromEntries(Object.entries(sourceNode.slots).map(([name, children]) => [name, lowerLiquidElseBranches(children as MNode[], baseComponent, options)])),
      } : {}),
    };
    const elseNode = node.name === "Show" ? node.meta.else as MNode | undefined : undefined;
    const condition = node.bindings?.when?.code;
    const liquidCondition = typeof condition === "string" ? toLiquidCondition(condition) : undefined;
    if (!elseNode || !liquidCondition) {
      lowered.push(node);
      continue;
    }

    const elseChildren = elseNode.name === "Fragment" && Array.isArray(elseNode.children)
      ? lowerLiquidElseBranches(elseNode.children as MNode[], baseComponent, options)
      : lowerLiquidElseBranches([elseNode], baseComponent, options);
    const renderNodes = (children: MNode[]) => generators.liquid({ ...baseComponent, children, style: "" }, { ...options, prettier: false, reactive: false });
    lowered.push({
      "@type": "@builder.io/mitosis/node",
      name: "div",
      properties: { _text: `{% if ${liquidCondition} %}${renderNodes(node.children ?? [])}{% else %}${renderNodes(elseChildren)}{% endif %}` },
      bindings: {},
      meta: {},
      scope: {},
      children: [],
    });
  }
  return lowered;
}

function normalizeSwiftShowBranches(nodes: MNode[]): MNode[] {
  return nodes.map((sourceNode) => {
    const node: MNode = {
      ...sourceNode,
      meta: { ...(sourceNode.meta ?? {}) },
      children: Array.isArray(sourceNode.children) ? normalizeSwiftShowBranches(sourceNode.children) : sourceNode.children,
      ...(sourceNode.slots ? {
        slots: Object.fromEntries(Object.entries(sourceNode.slots).map(([name, children]) => [name, normalizeSwiftShowBranches(children as MNode[])])),
      } : {}),
    };
    if (node.name === "Show" && node.bindings?.when) {
      node.name = "Group";
      node.bindings.if = node.bindings.when;
      delete node.bindings.when;
    }
    if (typeof node.bindings?._text?.code === "string") {
      node.name = "Text";
      node.bindings.innerHTML = node.bindings._text;
      delete node.bindings._text;
    }
    if (swiftTextTags.has(String(node.name).toLowerCase()) && node.children?.length) {
      if (node.children.length === 1) {
        const child = node.children[0] as MNode;
        const textBinding = child.bindings?.innerHTML ?? child.bindings?._text;
        if (typeof textBinding?.code === "string") {
          node.name = "Text";
          node.bindings = { ...(node.bindings ?? {}), innerHTML: textBinding };
          node.children = [];
        } else if (typeof child.properties?._text === "string") {
          node.name = "Text";
          node.properties = { ...(node.properties ?? {}), _text: child.properties._text };
          node.children = [];
        }
      }
      if (node.children?.length) node.name = "div";
    }
    return node;
  });
}

function decodeSlotText(node: MNode): MNode {
  const encoded = node.properties?._text;
  if (typeof encoded === "string") {
    try {
      const decoded = JSON.parse(encoded);
      if (typeof decoded === "string" && JSON.stringify(decoded) === encoded) node.properties._text = decoded;
    } catch {
      // Non-JSON text is a raw text node or an expression preserved elsewhere.
    }
  }
  return node;
}

function isMitosisTextNode(node: MNode): boolean {
  return Object.hasOwn(node.properties ?? {}, "_text") || Object.hasOwn(node.bindings ?? {}, "_text");
}

function lowerNamedComponentSlots(nodes: MNode[], target: MitosisTarget): MNode[] {
  const result: MNode[] = [];
  for (const sourceNode of nodes) {
    const node: MNode = {
      ...sourceNode,
      properties: { ...(sourceNode.properties ?? {}) },
      bindings: { ...(sourceNode.bindings ?? {}) },
      children: Array.isArray(sourceNode.children) ? lowerNamedComponentSlots(sourceNode.children, target) : sourceNode.children,
      ...(sourceNode.slots ? {
        slots: Object.fromEntries(Object.entries(sourceNode.slots).map(([name, children]) => [name, lowerNamedComponentSlots(children as MNode[], target)])),
      } : {}),
    };

    if (target === "builder" && node.slots) {
      for (const slotChildren of Object.values(node.slots) as MNode[][]) slotChildren.forEach(decodeSlotText);
    } else if (target === "solid" && node.slots) {
      for (const [slotName, slotChildren] of Object.entries(node.slots) as [string, MNode[]][]) {
        if (slotChildren.length !== 1) continue;
        const slotChild = decodeSlotText(slotChildren[0]);
        if (Object.hasOwn(slotChild.bindings ?? {}, "_text")) node.bindings[slotName] = slotChild.bindings._text;
        else if (typeof slotChild.properties?._text === "string") node.properties[slotName] = slotChild.properties._text;
      }
      delete node.slots;
    } else if (target === "reactNative" && node.slots) {
      for (const slotChildren of Object.values(node.slots) as MNode[][]) {
        for (const child of slotChildren) {
          const decoded = decodeSlotText(child).properties?._text;
          if (typeof decoded === "string" && !Object.hasOwn(child.bindings ?? {}, "_text")) {
            child.bindings ??= {};
            child.bindings._text = { code: JSON.stringify(decoded), type: "single", bindingType: "expression" };
            delete child.properties._text;
          }
        }
      }
    } else if (nativeSlotProjectionTargets.has(target) && node.slots) {
      const projected: MNode[] = [];
      for (const [slotName, slotChildren] of Object.entries(node.slots) as [string, MNode[]][]) {
        const children = slotChildren.map(decodeSlotText);
        if (target === "vue" || target === "svelte") {
          projected.push({
            "@type": "@builder.io/mitosis/node",
            name: target === "vue" ? "template" : "svelte:fragment",
            properties: target === "vue" ? { [`v-slot:${slotName}`]: "" } : { slot: slotName },
            bindings: {},
            meta: {},
            scope: {},
            children,
          });
          continue;
        }
        if (target === "marko") {
          projected.push({
            "@type": "@builder.io/mitosis/node",
            name: `@${slotName}`,
            properties: {},
            bindings: {},
            meta: {},
            scope: {},
            children,
          });
          continue;
        }

        const slotAttribute = target === "qwik" ? "q:slot" : target === "angular" ? slotName : "slot";
        for (const child of children) {
          if (isMitosisTextNode(child)) {
            projected.push({
              "@type": "@builder.io/mitosis/node",
              name: "span",
              properties: { [slotAttribute]: slotName },
              bindings: {},
              meta: {},
              scope: {},
              children: [child],
            });
          } else {
            child.properties ??= {};
            child.properties[slotAttribute] = slotAttribute === slotName ? "" : slotName;
            projected.push(child);
          }
        }
      }
      node.children = [...(node.children ?? []), ...projected];
      delete node.slots;
    }

    if (node.name === "Slot" && target === "marko") {
      node.name = node.properties.name ? `@${node.properties.name}` : "@renderBody";
      delete node.properties.name;
    } else if (node.name === "Slot" && target === "solid") {
      const slotName = node.properties.name;
      const code = typeof slotName === "string" && slotName !== "default" ? `props.${slotName}` : "props.children";
      const valueNode: MNode = {
        "@type": "@builder.io/mitosis/node",
        name: "div",
        properties: {},
        bindings: { _text: { code, type: "single", bindingType: "expression" } },
        meta: {},
        scope: {},
        children: [],
      };
      if (node.children?.length) {
        node.name = "Show";
        node.properties = {};
        node.bindings = { when: { code, type: "single", bindingType: "expression" } };
        node.meta = { ...node.meta, else: { "@type": "@builder.io/mitosis/node", name: "Fragment", properties: {}, bindings: {}, meta: {}, scope: {}, children: node.children } };
        node.children = [valueNode];
      } else {
        node.name = valueNode.name;
        node.properties = valueNode.properties;
        node.bindings = valueNode.bindings;
        node.meta = valueNode.meta;
        node.children = [];
      }
    } else if (node.name === "Slot" && nativeSlotOutletTargets.has(target)) node.name = "slot";
    result.push(node);
  }
  return result;
}

function resultFiles(value: unknown, target: string, name: string): { path: string; contents: string; kind: "component" | "style" | "metadata" }[] {
  if (typeof value === "string") return [{ path: `${name}.${extensionFor(target)}`, contents: value, kind: "component" }];
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    if (typeof obj.code === "string") return [{ path: `${name}.${extensionFor(target)}`, contents: obj.code, kind: "component" }];
    if (Array.isArray(obj.files)) return obj.files.flatMap((f: any, i: number) => typeof f === "string" ? [{ path: `${name}${i ? `-${i}` : ""}.${extensionFor(target)}`, contents: f, kind: "component" as const }] : typeof f?.contents === "string" ? [{ path: f.path || `${name}${i ? `-${i}` : ""}.${extensionFor(target)}`, contents: f.contents, kind: f.kind === "style" ? "style" as const : "component" as const }] : []);
  }
  return [{ path: `${name}.${extensionFor(target)}`, contents: JSON.stringify(value, null, 2), kind: "component" }];
}
function extensionFor(target: string): string {
  const extensions: Record<string, string> = { builder: "json", webcomponent: "js", react: "tsx", preact: "tsx", reactNative: "tsx", solid: "tsx", angular: "ts", vue: "vue", svelte: "svelte", qwik: "tsx", stencil: "tsx", lit: "ts", html: "html", customElement: "js", liquid: "liquid", alpine: "html", marko: "marko", mitosis: "lite.tsx", swift: "swift", taro: "tsx", template: "template", rsc: "tsx" };
  return extensions[target] ?? "txt";
}
export function generateWithMitosis(context: GenerationContext): GenerationResult {
  const target = context.target as MitosisTarget;
  if (!(target in generators)) throw new Error(`Unsupported Mitosis target: ${target}`);
  const component = componentIRToMitosis(context.component);
  component.children = lowerNamedComponentSlots(component.children, target);
  const qwikBaseline = target === "qwik" ? JSON.parse(JSON.stringify(component)) as MComponent : undefined;
  const qwikDefaults = target === "qwik" ? applyQwikPropDefaults(component, context.component.props) : [];
  if (target === "swift") {
    applySwiftPropTypes(component, context.component.props);
    applySwiftPropDefaults(component.children, context.component.props);
  }
  if (expressionPropDefaultTargets.has(target)) applyExpressionPropDefaults(component.children, context.component.props);
  if (target === "liquid") component.children = lowerLiquidElseBranches(component.children, component, context.options);
  if (target === "reactNative") normalizeReactNativeFragmentLinks(component);
  if (siblingElseTargets.has(target)) component.children = lowerElseBranches(component.children);
  if (target === "swift") component.children = normalizeSwiftShowBranches(component.children);
  let output = generators[target](component, context.options);
  let qwikDefaultsInjected = true;
  if (target === "qwik" && qwikDefaults.length > 0) {
    const outputWithDefaults = typeof output === "string" ? addQwikPropDefaults(output, qwikDefaults) : undefined;
    if (outputWithDefaults === undefined) {
      output = generators.qwik(qwikBaseline as MComponent, context.options);
      qwikDefaultsInjected = false;
    } else {
      output = outputWithDefaults;
    }
  }
  if (target === "liquid" && typeof output === "string") output = addLiquidPropDefaults(output, context.component);
  if (target === "swift" && typeof output === "string") output = addSwiftPropDefaults(output, context.component.props);
  const emitsPropTypes = context.options.typescript === true && propTypeTargets.has(target);
  const emitsStateTypes = context.options.typescript === true && stateTypeTargets.has(target);
  const diagnostics: Diagnostic[] = [
    {
      severity: "warning",
      code: "MITOSIS_TARGET_SEMANTICS_UNVERIFIED",
      message: `DesignOS has smoke-tested code generation for ${target}, but has not verified semantic parity for this target.`,
      path: `target.${target}`,
    },
    ...context.component.props
      .filter((prop) => prop.type !== undefined)
      .filter((prop) => target === "swift"
        ? !swiftPrimitiveType(prop.type)
        : !emitsPropTypes || typeof prop.type !== "string" || !prop.type.trim())
      .map((prop) => ({
        severity: "warning" as const,
        code: "MITOSIS_PROP_TYPE_NOT_PRESERVED",
        message: `The ${target} Mitosis output does not preserve the type annotation for prop "${prop.name}" with the current target options.`,
        path: `props.${prop.name}.type`,
      })),
    ...context.component.state
      .filter((state) => state.type !== undefined)
      .filter((state) => !emitsStateTypes || typeof state.type !== "string" || !state.type.trim())
      .map((state) => ({
        severity: "warning" as const,
        code: "MITOSIS_STATE_TYPE_NOT_PRESERVED",
        message: `The ${target} Mitosis output does not preserve the type annotation for state "${state.name}" with the current target options.`,
        path: `state.${state.name}.type`,
      })),
    ...context.component.props
      .filter((prop) => prop.defaultValue !== undefined)
      .filter((prop) => !preservesPropDefault(target, prop.name, prop.defaultValue, prop.type)
        || (target === "qwik" && !qwikDefaultsInjected))
      .map((prop) => ({
        severity: "warning" as const,
        code: "MITOSIS_PROP_DEFAULT_NOT_PRESERVED",
        message: `The ${target} Mitosis output does not preserve the default value for prop "${prop.name}".`,
        path: `props.${prop.name}.defaultValue`,
      })),
    ...(hasUnsupportedNamedComponentSlots(context.component.root, target) ? [{
      severity: "warning" as const,
      code: "MITOSIS_NAMED_COMPONENT_SLOT_NOT_PRESERVED",
      message: `The ${target} Mitosis output does not preserve named component slots for the current target.`,
      path: "root.slots",
    }] : []),
    ...(hasUnsupportedNamedSlotOutlet(context.component.root, target) ? [{
      severity: "warning" as const,
      code: "MITOSIS_SLOT_OUTLET_NOT_PRESERVED",
      message: "The SwiftUI output does not connect a slot outlet to caller-provided content; only fallback markup may render.",
      path: "root.slot",
    }] : []),
    ...(target === "liquid" && hasUnsupportedLiquidElse(context.component.root) ? [{
      severity: "warning" as const,
      code: "MITOSIS_CONDITIONAL_ELSE_NOT_PRESERVED",
      message: "The Liquid target cannot safely lower this conditional else expression.",
      path: "root.otherwise",
    }] : []),
    ...(eventlessTargets.has(target) && hasEventHandlers(context.component.root) ? [{
      severity: "warning" as const,
      code: "MITOSIS_EVENT_HANDLER_NOT_PRESERVED",
      message: `The ${target} target has no interactive event runtime and cannot preserve event handler bindings.`,
      path: "root.events",
    }] : []),
  ];
  return { target: context.target, files: resultFiles(output, target, context.component.name), diagnostics };
}

function mitosisNodeHasEventBindings(node: MNode): boolean {
  if (Object.entries(node.bindings ?? {}).some(([name, binding]: [string, any]) =>
    /^on[A-Z]/.test(name) && binding?.bindingType === "function",
  )) return true;
  if ((node.children ?? []).some((child: MNode) => mitosisNodeHasEventBindings(child))) return true;
  return Object.values(node.slots ?? {}).some((children: any) => Array.isArray(children) && children.some((child: MNode) => mitosisNodeHasEventBindings(child)));
}

function mitosisNodeHasNamedSlots(node: MNode): boolean {
  if (Object.keys(node.slots ?? {}).some((name) => name !== "default")) return true;
  if (typeof node.properties?.slot === "string" && node.properties.slot !== "" && node.properties.slot !== "default") return true;
  if ((node.children ?? []).some((child: MNode) => mitosisNodeHasNamedSlots(child))) return true;
  return Object.values(node.slots ?? {}).some((children: any) => Array.isArray(children) && children.some((child: MNode) => mitosisNodeHasNamedSlots(child)));
}

function mitosisNodeHasSlotOutlet(node: MNode): boolean {
  if (node.name === "Slot") return true;
  if ((node.children ?? []).some((child: MNode) => mitosisNodeHasSlotOutlet(child))) return true;
  return Object.values(node.slots ?? {}).some((children: any) => Array.isArray(children) && children.some((child: MNode) => mitosisNodeHasSlotOutlet(child)));
}

/** Generate directly from Mitosis parser output so hooks, context, refs, subcomponents,
 * target blocks and other upstream semantics are not narrowed through ComponentIR. */
export function generateMitosisSourceComponent(
  authoredComponent: MitosisComponent,
  target: MitosisTarget,
  options: Record<string, unknown> = {},
): GenerationResult {
  if (!(target in generators)) throw new Error(`Unsupported Mitosis target: ${target}`);
  const component = structuredClone(authoredComponent) as MComponent;
  component.children = lowerNamedComponentSlots(component.children ?? [], target);
  if (target === "liquid") component.children = lowerLiquidElseBranches(component.children, component, options);
  if (target === "reactNative") normalizeReactNativeFragmentLinks(component);
  if (siblingElseTargets.has(target)) component.children = lowerElseBranches(component.children);
  if (target === "swift") component.children = normalizeSwiftShowBranches(component.children);

  const output = generators[target](component, options);
  const diagnostics: Diagnostic[] = [{
    severity: "warning",
    code: "MITOSIS_TARGET_SEMANTICS_UNVERIFIED",
    message: `DesignOS has not verified semantic parity for all Mitosis source features on ${target}; output is generated by the upstream Mitosis target emitter.`,
    path: `target.${target}`,
  }];
  if (eventlessTargets.has(target) && (component.hooks?.onEvent?.length || component.children.some((node: MNode) => mitosisNodeHasEventBindings(node)))) {
    diagnostics.push({
      severity: "warning",
      code: "MITOSIS_EVENT_HANDLER_NOT_PRESERVED",
      message: `The ${target} target has no interactive event runtime and cannot preserve event handler bindings.`,
      path: "source.events",
    });
  }
  if (target === "swift" && component.children.some((node: MNode) => mitosisNodeHasNamedSlots(node))) {
    diagnostics.push({
      severity: "warning",
      code: "MITOSIS_NAMED_COMPONENT_SLOT_NOT_PRESERVED",
      message: "The Swift target adapter does not preserve named component slot composition.",
      path: "source.children.slots",
    });
  }
  if (target === "swift" && component.children.some((node: MNode) => mitosisNodeHasSlotOutlet(node))) {
    diagnostics.push({
      severity: "warning",
      code: "MITOSIS_SLOT_OUTLET_NOT_PRESERVED",
      message: "The Swift target output does not connect a Mitosis Slot outlet to caller-provided content; only fallback markup may render.",
      path: "source.children.slot",
    });
  }
  return { target, files: resultFiles(output, target, component.name), diagnostics };
}

function generateProjectRegistry(target: "react" | "vue", entries: CompilerProjectRegistryEntry[]): GeneratedFile {
  const imports = entries.map((entry, index) => {
    const modulePath = target === "vue" ? entry.modulePath : entry.modulePath.replace(/\.(?:tsx?|jsx?)$/, "");
    return `import DesignOSComponent${index} from ${JSON.stringify(`./${modulePath}`)};`;
  });
  const registrations = entries.map((entry, index) => `  ${JSON.stringify(entry.type)}: DesignOSComponent${index},`);
  return {
    path: "components.ts",
    kind: "metadata",
    contents: [
      ...imports,
      "",
      "export const components = {",
      ...registrations,
      "};",
      "",
      "export default components;",
      "",
    ].join("\n"),
  };
}

export function createMitosisTarget(target: MitosisTarget) {
  return {
    name: target,
    generate: (context: GenerationContext) => generateWithMitosis(context),
    generateMitosis: (component: MitosisComponent, options: Record<string, unknown>) => generateMitosisSourceComponent(component, target, options),
    ...((target === "react" || target === "vue")
      ? { generateProjectRegistry: (entries: CompilerProjectRegistryEntry[]) => generateProjectRegistry(target, entries) }
      : {}),
  };
}
export function createMitosisCompiler(): TargetRegistry {
  const registry = new TargetRegistry();
  for (const target of mitosisTargets) registry.register(createMitosisTarget(target));
  return registry;
}
