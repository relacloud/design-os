import type { ComponentManifest, PageNode } from "@designos/core";

export type CompilerTarget = "react" | "vue" | "angular" | "html" | "svelte" | "solid" | "alpine" | "builder" | "customElement" | "liquid" | "lit" | "marko" | "mitosis" | "preact" | "qwik" | "reactNative" | "rsc" | "stencil" | "swift" | "taro" | "template" | "webcomponent";

export interface IRImport {
  source: string;
  names: string[];
  typeOnly?: boolean;
}

export interface IRProp {
  name: string;
  type?: string;
  optional?: boolean;
  defaultValue?: unknown;
}

export interface IRState {
  name: string;
  type?: string;
  initialValue: string;
}

export interface IRBinding {
  code: string;
  kind: "expression" | "event" | "spread";
  eventName?: string;
  parameters?: string[];
}

export interface IRAttribute {
  name: string;
  value?: string;
  binding?: IRBinding;
}

export interface IRTextNode {
  kind: "text";
  value: string;
}

export interface IRExpressionNode {
  kind: "expression";
  binding: IRBinding;
}

export interface IRElementNode {
  kind: "element";
  tag: string;
  attributes?: IRAttribute[];
  children?: IRNode[];
}

export interface IRComponentNode {
  kind: "component";
  name: string;
  attributes?: IRAttribute[];
  children?: IRNode[];
  slots?: Record<string, IRNode[]>;
}

export interface IRFragmentNode {
  kind: "fragment";
  children: IRNode[];
}

export interface IRConditionalNode {
  kind: "conditional";
  condition: IRBinding;
  then: IRNode[];
  otherwise?: IRNode[];
}

export interface IRLoopNode {
  kind: "loop";
  collection: IRBinding;
  itemName: string;
  indexName?: string;
  children: IRNode[];
}

export interface IRSlotNode {
  kind: "slot";
  name?: string;
  fallback?: IRNode[];
}

export type IRNode = IRTextNode | IRExpressionNode | IRElementNode | IRComponentNode | IRFragmentNode | IRConditionalNode | IRLoopNode | IRSlotNode;

export interface ComponentIR {
  version: "0.1";
  name: string;
  imports: IRImport[];
  props: IRProp[];
  state: IRState[];
  root: IRNode;
  styles?: string;
  metadata?: Record<string, unknown>;
}

export interface ComponentSource {
  manifest: ComponentManifest;
  implementation: { kind: "ir"; component: ComponentIR } | { kind: "runtime"; module: string; exportName?: string };
}

export interface Diagnostic {
  severity: "error" | "warning" | "info";
  code: string;
  message: string;
  path?: string;
}

export interface GeneratedFile {
  path: string;
  contents: string;
  kind: "component" | "style" | "metadata";
}

export interface GenerationContext {
  target: CompilerTarget;
  component: ComponentIR;
  options: Record<string, unknown>;
}

export interface GenerationResult {
  target: CompilerTarget;
  files: GeneratedFile[];
  diagnostics: Diagnostic[];
}

export interface CompilerPlugin {
  name: string;
  order?: number;
  beforeNormalize?(component: ComponentIR): ComponentIR | void;
  afterNormalize?(component: ComponentIR): ComponentIR | void;
  beforeGenerate?(context: GenerationContext): void | Promise<void>;
  afterGenerate?(result: GenerationResult): GenerationResult | void;
}

export interface CompilerTargetDefinition {
  name: CompilerTarget;
  generate(context: GenerationContext): GenerationResult;
}

export class TargetRegistry {
  private readonly targets = new Map<CompilerTarget, CompilerTargetDefinition>();

  register(target: CompilerTargetDefinition): void {
    if (this.targets.has(target.name)) throw new Error(`Compiler target already registered: ${target.name}`);
    this.targets.set(target.name, target);
  }

  get(target: CompilerTarget): CompilerTargetDefinition {
    const definition = this.targets.get(target);
    if (!definition) throw new Error(`Compiler target not registered: ${target}`);
    return definition;
  }

  names(): CompilerTarget[] { return [...this.targets.keys()]; }
}

export interface CompileOptions {
  target: CompilerTarget;
  targetOptions?: Record<string, unknown>;
  plugins?: CompilerPlugin[];
}

export function normalizeComponent(component: ComponentIR): ComponentIR {
  return {
    ...component,
    imports: [...component.imports],
    props: [...component.props],
    state: [...component.state],
    metadata: { ...component.metadata },
  };
}

export function validateComponentIR(component: ComponentIR): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  if (!component.name) diagnostics.push({ severity: "error", code: "COMPONENT_NAME_REQUIRED", message: "ComponentIR.name is required", path: "name" });
  if (!component.root) diagnostics.push({ severity: "error", code: "COMPONENT_ROOT_REQUIRED", message: "ComponentIR.root is required", path: "root" });
  const names = new Set<string>();
  for (const prop of component.props) {
    if (names.has(prop.name)) diagnostics.push({ severity: "error", code: "DUPLICATE_PROP", message: `Duplicate prop: ${prop.name}`, path: "props" });
    names.add(prop.name);
  }
  return diagnostics;
}

export async function compileComponent(
  component: ComponentIR,
  registry: TargetRegistry,
  options: CompileOptions,
): Promise<GenerationResult> {
  const plugins = [...(options.plugins ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  let normalized = normalizeComponent(component);
  for (const plugin of plugins) normalized = plugin.beforeNormalize?.(normalized) ?? normalized;
  for (const plugin of plugins) normalized = plugin.afterNormalize?.(normalized) ?? normalized;
  const diagnostics = validateComponentIR(normalized);
  if (diagnostics.some((diagnostic) => diagnostic.severity === "error")) {
    return { target: options.target, files: [], diagnostics };
  }
  const context: GenerationContext = { target: options.target, component: normalized, options: options.targetOptions ?? {} };
  for (const plugin of plugins) await plugin.beforeGenerate?.(context);
  let result = registry.get(options.target).generate(context);
  result = { ...result, diagnostics: [...diagnostics, ...result.diagnostics] };
  for (const plugin of plugins) result = (await plugin.afterGenerate?.(result)) ?? result;
  return result;
}

export function pageNodeToComponentIR(node: PageNode): ComponentIR {
  return {
    version: "0.1",
    name: node.type,
    imports: [],
    props: Object.keys(node.props).map((name) => ({ name, defaultValue: node.props[name] })),
    state: [],
    root: { kind: "component", name: node.type, attributes: Object.keys(node.props).map((name) => ({ name, binding: { kind: "expression", code: `props.${name}` } })) },
    metadata: { sourceNodeId: node.id },
  };
}

export { componentIRToMitosis, createMitosisCompiler, createMitosisTarget, generateWithMitosis, mitosisTargets } from "./mitosis";
export type { MitosisTarget } from "./mitosis";
