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

function toMitosisNode(node: IRNode): MNode {
  const base: MNode = { "@type": "@builder.io/mitosis/node", name: "div", meta: {}, scope: {}, properties: {}, bindings: {}, children: [] };
  if (node.kind === "text") {
    base.properties._text = node.value;
  } else if (node.kind === "expression") {
    base.bindings._text = { code: node.binding.code, type: "single", bindingType: "expression" };
  } else if (node.kind === "slot") {
    base.name = "Slot";
    if (node.name) base.properties.name = node.name;
    if (node.fallback) base.children = node.fallback.map(toMitosisNode);
  } else if (node.kind === "fragment") {
    base.name = "Fragment";
    base.children = node.children.map(toMitosisNode);
  } else if (node.kind === "conditional") {
    base.name = "Show";
    base.bindings.when = { code: node.condition.code, type: "single", bindingType: "expression" };
    base.children = node.then.map(toMitosisNode);
    if (node.otherwise?.length) base.slots = { fallback: node.otherwise.map(toMitosisNode) };
  } else if (node.kind === "loop") {
    base.name = "For";
    base.scope = { forName: node.itemName, indexName: node.indexName, collectionName: undefined };
    base.bindings.each = { code: node.collection.code, type: "single", bindingType: "expression" };
    base.children = node.children.map(toMitosisNode);
  } else {
    base.name = node.kind === "element" ? node.tag : node.name;
    base.children = (node.children ?? []).map(toMitosisNode);
    for (const attribute of node.attributes ?? []) applyAttribute(base, attribute);
    if (node.kind === "component" && node.slots) {
      base.slots = Object.fromEntries(Object.entries(node.slots).map(([name, children]) => [name, children.map(toMitosisNode)]));
    }
  }
  return base;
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
  return {
    "@type": "@builder.io/mitosis/component",
    name: component.name,
    imports,
    exports: {},
    inputs: component.props.map((prop) => ({ name: prop.name, defaultValue: prop.defaultValue })),
    props: Object.fromEntries(component.props.map((prop) => [prop.name, { propertyType: "normal", optional: !!prop.optional }])),
    defaultProps: Object.fromEntries(component.props.filter((prop) => prop.defaultValue !== undefined).map((prop) => [prop.name, { type: "property", code: JSON.stringify(prop.defaultValue) }])),
    state: Object.fromEntries(component.state.map((item) => [item.name, { type: "property", code: item.initialValue }])),
    meta: { ...(component.metadata ?? {}) },
    refs: {},
    context: { get: {}, set: {} },
    hooks: { onMount: [], onEvent: [] },
    children: component.root.kind === "fragment" ? component.root.children.map(toMitosisNode) : [toMitosisNode(component.root)],
    subComponents: [],
    ...(component.styles ? { style: component.styles } : {}),
  };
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
  const output = generators[target](component, context.options);
  const diagnostics: Diagnostic[] = [
    {
      severity: "warning",
      code: "MITOSIS_TARGET_SEMANTICS_UNVERIFIED",
      message: `DesignOS has smoke-tested code generation for ${target}, but has not verified semantic parity for this target.`,
      path: `target.${target}`,
    },
    ...context.component.props
      .filter((prop) => prop.type !== undefined)
      .map((prop) => ({
        severity: "warning" as const,
        code: "MITOSIS_PROP_TYPE_NOT_PRESERVED",
        message: `The ${target} Mitosis bridge does not currently carry the type annotation for prop "${prop.name}" into generated output.`,
        path: `props.${prop.name}.type`,
      })),
    ...context.component.state
      .filter((state) => state.type !== undefined)
      .map((state) => ({
        severity: "warning" as const,
        code: "MITOSIS_STATE_TYPE_NOT_PRESERVED",
        message: `The ${target} Mitosis bridge does not currently carry the type annotation for state "${state.name}" into generated output.`,
        path: `state.${state.name}.type`,
      })),
  ];
  return { target: context.target, files: resultFiles(output, target, context.component.name), diagnostics };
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
