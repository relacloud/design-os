import type { ComponentManifest, PageNode } from "@designos/core";
import type { MitosisComponent } from "@builder.io/mitosis/types";

export type CompilerTarget = "react" | "vue" | "blade" | "angular" | "html" | "svelte" | "solid" | "alpine" | "builder" | "customElement" | "liquid" | "lit" | "marko" | "mitosis" | "preact" | "qwik" | "reactNative" | "rsc" | "stencil" | "swift" | "taro" | "template" | "webcomponent";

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
  implementation: { kind: "ir"; component: ComponentIR }
    | { kind: "mitosis"; component: MitosisComponent }
    | { kind: "runtime"; module: string; exportName?: string };
}

/** A project-local file used by a component implementation. */
export interface ComponentAssetReference {
  /** Path relative to the DesignOS project root; absolute paths and traversal are not allowed. */
  source: string;
  /** Path relative to the generated target directory. Defaults to `source`. */
  outputPath?: string;
}

/** A component definition that can be compiled for a framework target. */
export type CompilerProjectComponent = Omit<ComponentSource, "implementation"> & {
  /** Project compilation accepts neutral DesignOS IR or a parsed Mitosis component. */
  implementation: { kind: "ir"; component: ComponentIR } | { kind: "mitosis"; component: MitosisComponent };
  /** Target-relative module directory; defaults to `components` and preserves relative import layout. */
  outputDirectory?: string;
  /** CSS/resources imported by the generated entry module; copied with the project assets. */
  styles?: ComponentAssetReference[];
  assets?: ComponentAssetReference[];
};

/** Framework-neutral component source catalog consumed by the future project compiler. */
export interface CompilerProject {
  schemaVersion: "1";
  components: CompilerProjectComponent[];
  /** Global CSS/resources copied into every target artifact directory. */
  styles?: ComponentAssetReference[];
}

/** File-based DesignOS source project consumed by the CLI. */
export interface CompilerSourceProjectComponent {
  source: string;
  manifest: string;
  exportName?: string;
  outputDirectory?: string;
  styles?: ComponentAssetReference[];
  assets?: ComponentAssetReference[];
}

export interface CompilerSourceProject {
  schemaVersion: "2";
  components: CompilerSourceProjectComponent[];
  /** Global CSS/resources copied into every target artifact directory. */
  styles?: ComponentAssetReference[];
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
  afterGenerate?(result: GenerationResult): GenerationResult | void | Promise<GenerationResult | void>;
}

export interface CompilerProjectRegistryEntry {
  /** Framework-neutral serialized component type used by PageNode.type. */
  type: string;
  /** Generated module path relative to the target output directory. */
  modulePath: string;
}

export interface CompilerTargetDefinition {
  name: CompilerTarget;
  generate(context: GenerationContext): GenerationResult;
  /** Optional lossless path for components parsed from the Mitosis TSX contract. */
  generateMitosis?(component: MitosisComponent, options: Record<string, unknown>): GenerationResult;
  /** Optional target-specific source file that maps PageNode types to generated framework modules. */
  generateProjectRegistry?(entries: CompilerProjectRegistryEntry[]): GeneratedFile;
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

export interface CompilerProjectAssetOutput {
  /** Source path relative to the project root. */
  source: string;
  /** Destination path relative to the compiler output directory. */
  outputPath: string;
}

export interface CompileProjectResult {
  target: CompilerTarget;
  files: GeneratedFile[];
  assets: CompilerProjectAssetOutput[];
  diagnostics: Diagnostic[];
}

export function normalizeComponent(component: ComponentIR): ComponentIR {
  return structuredClone(component);
}

export function validateComponentIR(component: ComponentIR): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  if (!component || typeof component !== "object") {
    return [{ severity: "error", code: "COMPONENT_IR_REQUIRED", message: "ComponentIR must be an object", path: "component" }];
  }
  if (typeof component.name !== "string" || !component.name.trim()) diagnostics.push({ severity: "error", code: "COMPONENT_NAME_REQUIRED", message: "ComponentIR.name is required", path: "name" });
  if (!component.root || typeof component.root !== "object") diagnostics.push({ severity: "error", code: "COMPONENT_ROOT_REQUIRED", message: "ComponentIR.root is required", path: "root" });
  if (!Array.isArray(component.imports)) diagnostics.push({ severity: "error", code: "COMPONENT_IMPORTS_INVALID", message: "ComponentIR.imports must be an array", path: "imports" });
  if (!Array.isArray(component.state)) diagnostics.push({ severity: "error", code: "COMPONENT_STATE_INVALID", message: "ComponentIR.state must be an array", path: "state" });
  if (!Array.isArray(component.props)) {
    diagnostics.push({ severity: "error", code: "COMPONENT_PROPS_INVALID", message: "ComponentIR.props must be an array", path: "props" });
    return diagnostics;
  }
  const names = new Set<string>();
  for (const prop of component.props) {
    if (names.has(prop.name)) diagnostics.push({ severity: "error", code: "DUPLICATE_PROP", message: `Duplicate prop: ${prop.name}`, path: "props" });
    names.add(prop.name);
  }
  return diagnostics;
}

function serializedValue(value: unknown): string {
  if (value === undefined) return "undefined";
  return JSON.stringify(value, (_key, nested) => {
    if (!nested || typeof nested !== "object" || Array.isArray(nested)) return nested;
    return Object.fromEntries(Object.entries(nested).sort(([left], [right]) => left.localeCompare(right)));
  });
}

/**
 * Manifest defaults populate authored PageNodes; source defaults remain runtime
 * fallbacks. A mismatch is reported instead of silently rewriting either side.
 */
export function validateManifestImplementationContract(
  manifest: ComponentManifest,
  implementation: CompilerProjectComponent["implementation"],
  path = "component",
): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  const sourceProps = implementation.kind === "ir"
    ? new Map(implementation.component.props.map((prop) => [prop.name, prop]))
    : new Map(
      ((implementation.component.meta as { designosProps?: Array<{ name: string; optional: boolean; defaultValue?: unknown }> } | undefined)?.designosProps ?? [])
        .map((prop) => [prop.name, prop]),
  );
  const manifestFields = new Map(manifest.fields.map((field) => [field.name, field]));
  const supportsChildren = Boolean(
    manifest.capabilities?.canHaveChildren
      || manifest.slots?.some((slot) => slot.name === "default" || slot.name === "children"),
  );

  for (const prop of sourceProps.values()) {
    if (prop.name === "children" && supportsChildren) continue;
    if (!manifestFields.has(prop.name)) diagnostics.push({
      severity: "warning",
      code: "COMPILER_PROJECT_SOURCE_PROP_NOT_IN_MANIFEST",
      message: `Source prop "${prop.name}" is not editable through manifest "${manifest.type}".`,
      path: `${path}.implementation.component.props.${prop.name}`,
    });
  }

  for (const field of manifest.fields) {
    const prop = sourceProps.get(field.name);
    if (!prop) {
      if (field.required) diagnostics.push({
        severity: "error",
        code: "COMPILER_PROJECT_REQUIRED_FIELD_NOT_IN_SOURCE",
        message: `Required manifest field "${field.name}" is not declared by the source component.`,
        path: `${path}.manifest.fields.${field.name}`,
      });
      continue;
    }
    if (field.defaultValue !== undefined && prop.defaultValue !== undefined && serializedValue(field.defaultValue) !== serializedValue(prop.defaultValue)) diagnostics.push({
      severity: "error",
      code: "COMPILER_PROJECT_DEFAULT_MISMATCH",
      message: `Manifest default for "${field.name}" differs from the source runtime default; manifest defaults win for authored page data and source defaults remain runtime fallbacks.`,
      path: `${path}.manifest.fields.${field.name}.defaultValue`,
    });
  }

  return diagnostics;
}

function isSafeRelativePath(value: unknown): value is string {
  return typeof value === "string"
    && value.length > 0
    && !value.startsWith("/")
    && !value.includes("\\")
    && !/^[A-Za-z]:/.test(value)
    && value.split("/").every((part) => part.length > 0 && part !== "." && part !== "..");
}

export function validateCompilerProject(project: CompilerProject): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  if (!project || typeof project !== "object" || project.schemaVersion !== "1") {
    return [{ severity: "error", code: "COMPILER_PROJECT_SCHEMA_VERSION_UNSUPPORTED", message: "CompilerProject.schemaVersion must be \"1\"", path: "schemaVersion" }];
  }
  if (!Array.isArray(project.components)) {
    return [{ severity: "error", code: "COMPILER_PROJECT_COMPONENTS_REQUIRED", message: "CompilerProject.components must be an array", path: "components" }];
  }

  const componentTypes = new Set<string>();
  const componentNames = new Set<string>();
  const assetOutputs = new Map<string, string>();

  if (project.styles !== undefined && !Array.isArray(project.styles)) {
    diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_STYLES_INVALID", message: "styles must be an array", path: "styles" });
  }
  for (const [styleIndex, style] of (Array.isArray(project.styles) ? project.styles : []).entries()) {
    const stylePath = `styles[${styleIndex}]`;
    if (!isSafeRelativePath(style.source)) {
      diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_STYLE_SOURCE_PATH_INVALID", message: "Style source must be a safe path relative to the project root", path: `${stylePath}.source` });
      continue;
    }
    const outputPath = style.outputPath ?? style.source;
    if (!isSafeRelativePath(outputPath)) {
      diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_STYLE_OUTPUT_PATH_INVALID", message: "Style outputPath must be a safe path relative to the generated output directory", path: `${stylePath}.outputPath` });
      continue;
    }
    const normalizedOutputPath = outputPath.toLowerCase();
    const existingSource = assetOutputs.get(normalizedOutputPath);
    if (existingSource && existingSource !== style.source) {
      diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_STYLE_OUTPUT_COLLISION", message: `Different styles target the same output path: ${outputPath}`, path: `${stylePath}.outputPath` });
    } else {
      assetOutputs.set(normalizedOutputPath, style.source);
    }
  }

  project.components.forEach((definition, index) => {
    const prefix = `components[${index}]`;
    const manifest = definition?.manifest;
    const implementation = definition?.implementation;
    const type = manifest?.type;

    if (typeof type !== "string" || !type.trim()) {
      diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_COMPONENT_TYPE_REQUIRED", message: "Component manifest type must be a non-empty string", path: `${prefix}.manifest.type` });
    } else if (componentTypes.has(type)) {
      diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_DUPLICATE_COMPONENT_TYPE", message: `Duplicate component manifest type: ${type}`, path: `${prefix}.manifest.type` });
    } else {
      componentTypes.add(type);
    }

    if (!manifest || typeof manifest.displayName !== "string" || !manifest.displayName.trim() || !Array.isArray(manifest.fields)) {
      diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_COMPONENT_MANIFEST_INVALID", message: "Component manifest requires a displayName and fields array", path: `${prefix}.manifest` });
    }

    if (!implementation || (implementation.kind !== "ir" && implementation.kind !== "mitosis") || !implementation.component) {
      diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_IMPLEMENTATION_INVALID", message: "Project compilation requires a DesignOS IR or parsed Mitosis component implementation", path: `${prefix}.implementation` });
    } else {
      const name: unknown = implementation.component.name;
      if (typeof name !== "string" || !/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name)) {
        diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_COMPONENT_NAME_INVALID", message: `Component name must be a valid identifier for generated framework components: ${name}`, path: `${prefix}.implementation.component.name` });
      } else if (componentNames.has(name)) {
        diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_DUPLICATE_COMPONENT_NAME", message: `Duplicate component implementation name: ${name}`, path: `${prefix}.implementation.component.name` });
      } else {
        componentNames.add(name);
      }
      if (implementation.kind === "ir") {
        diagnostics.push(...validateComponentIR(implementation.component).map((diagnostic) => ({
          ...diagnostic,
          path: diagnostic.path ? `${prefix}.implementation.component.${diagnostic.path}` : `${prefix}.implementation.component`,
        })));
      } else if (implementation.component["@type"] !== "@builder.io/mitosis/component") {
        diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_MITOSIS_COMPONENT_INVALID", message: "Parsed Mitosis implementation has an invalid component discriminator", path: `${prefix}.implementation.component.@type` });
      }
      if (manifest && Array.isArray(manifest.fields)) diagnostics.push(...validateManifestImplementationContract(manifest, implementation, prefix));
    }

    const outputDirectory = definition?.outputDirectory ?? "components";
    if (!isSafeRelativePath(outputDirectory)) {
      diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_OUTPUT_DIRECTORY_INVALID", message: "outputDirectory must be a safe path relative to the target output directory", path: `${prefix}.outputDirectory` });
    }

    for (const collection of ["styles", "assets"] as const) {
      const references = definition?.[collection];
      if (references !== undefined && !Array.isArray(references)) {
        diagnostics.push({ severity: "error", code: `COMPILER_PROJECT_${collection.toUpperCase()}_INVALID`, message: `${collection} must be an array`, path: `${prefix}.${collection}` });
      }
      for (const [assetIndex, asset] of (Array.isArray(references) ? references : []).entries()) {
        const assetPath = `${prefix}.${collection}[${assetIndex}]`;
        if (!isSafeRelativePath(asset.source)) {
          diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_ASSET_SOURCE_PATH_INVALID", message: "Asset source must be a safe path relative to the project root", path: `${assetPath}.source` });
          continue;
        }
        const outputPath = asset.outputPath ?? asset.source;
        if (!isSafeRelativePath(outputPath)) {
          diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_ASSET_OUTPUT_PATH_INVALID", message: "Asset outputPath must be a safe path relative to the generated output directory", path: `${assetPath}.outputPath` });
          continue;
        }
        const normalizedOutputPath = outputPath.toLowerCase();
        const existingSource = assetOutputs.get(normalizedOutputPath);
        if (existingSource && existingSource !== asset.source) {
          diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_ASSET_OUTPUT_COLLISION", message: `Different assets target the same output path: ${outputPath}`, path: `${assetPath}.outputPath` });
        } else {
          assetOutputs.set(normalizedOutputPath, asset.source);
        }
      }
    }
  });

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

function relativeModulePath(fromFile: string, toFile: string): string {
  const fromDirectory = fromFile.split("/").slice(0, -1);
  const toParts = toFile.split("/");
  let shared = 0;
  while (shared < fromDirectory.length && shared < toParts.length && fromDirectory[shared] === toParts[shared]) shared++;
  const path = [
    ...Array.from({ length: fromDirectory.length - shared }, () => ".."),
    ...toParts.slice(shared),
  ].join("/");
  return path.startsWith(".") ? path : `./${path}`;
}

function addStyleImports(contents: string, moduleOutputPath: string, styles: ComponentAssetReference[]): string {
  const statements = [...new Set(styles.map((style) =>
    `import ${JSON.stringify(relativeModulePath(moduleOutputPath, style.outputPath ?? style.source))};`,
  ))].filter((statement) => !contents.includes(statement));
  if (statements.length === 0) return contents;
  const firstLineEnd = contents.indexOf("\n");
  if (contents.startsWith("// @ts-nocheck") && firstLineEnd >= 0) {
    return `${contents.slice(0, firstLineEnd + 1)}${statements.join("\n")}\n${contents.slice(firstLineEnd + 1)}`;
  }
  return `${statements.join("\n")}\n${contents}`;
}

export async function compileProject(
  project: CompilerProject,
  registry: TargetRegistry,
  options: CompileOptions,
): Promise<CompileProjectResult> {
  const diagnostics = validateCompilerProject(project);
  if (diagnostics.some((diagnostic) => diagnostic.severity === "error")) {
    return { target: options.target, files: [], assets: [], diagnostics };
  }

  const files: GeneratedFile[] = [];
  const assets = new Map<string, string>();
  const generatedPaths = new Set<string>();
  const registryEntries: CompilerProjectRegistryEntry[] = [];
  const targetDefinition = registry.get(options.target);

  for (const style of project.styles ?? []) {
    assets.set(style.outputPath ?? style.source, style.source);
  }

  for (const [index, definition] of project.components.entries()) {
    let result: GenerationResult;
    if (definition.implementation.kind === "ir") {
      result = await compileComponent(definition.implementation.component, registry, options);
    } else if (targetDefinition.generateMitosis) {
      result = targetDefinition.generateMitosis(definition.implementation.component, options.targetOptions ?? {});
    } else {
      result = {
        target: options.target,
        files: [],
        diagnostics: [{
          severity: "error",
          code: "COMPILER_TARGET_MITOSIS_SOURCE_UNSUPPORTED",
          message: `Target ${options.target} does not provide a Mitosis source generator.`,
          path: `components[${index}].implementation`,
        }],
      };
    }
    diagnostics.push(...result.diagnostics.map((diagnostic) => ({
      ...diagnostic,
      path: diagnostic.path ? `components[${index}].${diagnostic.path}` : `components[${index}]`,
    })));

    const componentName = definition.implementation.component.name;
    for (const file of result.files) {
      if (!isSafeRelativePath(file.path)) {
        diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_GENERATED_PATH_INVALID", message: `Target generated an unsafe relative file path: ${file.path}`, path: `components[${index}].output` });
        continue;
      }
      const outputPath = `${definition.outputDirectory ?? "components"}/${file.path}`;
      const normalizedPath = outputPath.toLowerCase();
      if (generatedPaths.has(normalizedPath)) {
        diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_GENERATED_PATH_COLLISION", message: `Multiple components generated the same output path: ${outputPath}`, path: `components[${index}].output` });
        continue;
      }
      generatedPaths.add(normalizedPath);
      const isEntryModule = file.kind === "component" && file.path.split("/").pop()?.startsWith(`${componentName}.`);
      files.push({
        ...file,
        path: outputPath,
        contents: isEntryModule && definition.styles?.length
          ? addStyleImports(file.contents, outputPath, definition.styles)
          : file.contents,
      });
    }

    if (targetDefinition.generateProjectRegistry) {
      const entryFiles = result.files.filter((file) => file.kind === "component" && file.path.split("/").pop()?.startsWith(`${componentName}.`));
      if (entryFiles.length !== 1) {
        diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_REGISTRY_ENTRY_AMBIGUOUS", message: `Expected one generated entry module for ${componentName}; found ${entryFiles.length}`, path: `components[${index}].output` });
      } else {
        registryEntries.push({
          type: definition.manifest.type,
          modulePath: `${definition.outputDirectory ?? "components"}/${entryFiles[0].path}`,
        });
      }
    }

    for (const asset of [...(definition.styles ?? []), ...(definition.assets ?? [])]) {
      assets.set(asset.outputPath ?? asset.source, asset.source);
    }
  }

  if (targetDefinition.generateProjectRegistry) {
    const registryFile = targetDefinition.generateProjectRegistry(registryEntries);
    if (!isSafeRelativePath(registryFile.path)) {
      diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_REGISTRY_PATH_INVALID", message: `Target generated an unsafe registry path: ${registryFile.path}`, path: "target.registry" });
    } else if (generatedPaths.has(registryFile.path.toLowerCase())) {
      diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_REGISTRY_PATH_COLLISION", message: `Registry output collides with a generated component file: ${registryFile.path}`, path: "target.registry" });
    } else {
      generatedPaths.add(registryFile.path.toLowerCase());
      files.push(registryFile);
    }
  } else {
    diagnostics.push({ severity: "info", code: "COMPILER_PROJECT_REGISTRY_NOT_REGISTERED", message: `Target ${options.target} has no verified project component registry emitter; generated files are emitted without components.ts.`, path: `target.${options.target}` });
  }

  for (const outputPath of assets.keys()) {
    if (generatedPaths.has(outputPath.toLowerCase())) {
      diagnostics.push({ severity: "error", code: "COMPILER_PROJECT_ASSET_GENERATED_PATH_COLLISION", message: `Asset output collides with a generated file: ${outputPath}`, path: "assets" });
    }
  }

  if (diagnostics.some((diagnostic) => diagnostic.severity === "error")) {
    return { target: options.target, files: [], assets: [], diagnostics };
  }

  return {
    target: options.target,
    files,
    assets: [...assets.entries()].map(([outputPath, source]) => ({ source, outputPath })),
    diagnostics,
  };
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

export { componentIRToMitosis, createMitosisCompiler, createMitosisTarget, generateMitosisSourceComponent, generateWithMitosis, mitosisTargets, mitosisTargetCapabilities } from "./mitosis";
export type { MitosisTarget, MitosisTargetCapability } from "./mitosis";
export { parseMitosisSource } from "./source";
export type { ParseMitosisSourceOptions } from "./source";
