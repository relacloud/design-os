import { readFile, realpath, stat } from "node:fs/promises";
import {
  dirname,
  extname,
  isAbsolute,
  relative,
  resolve,
  sep,
} from "node:path";
import { parse as parseTypeScriptSource } from "@babel/parser";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import semver from "semver";
import {
  parseMitosisSource,
  validateCompilerProject,
  type CompilerProject,
  type CompilerProjectComponent,
  type CompilerSourceProject,
  type Diagnostic,
} from "@designos/compiler-core";
import {
  ComponentManifestSchema,
  validateComponentManifest,
  type ComponentManifest,
} from "@designos/core";
import kitSchemaV1 from "../../../schemas/designos.kit.schema.json";
import kitSchemaV2 from "../../../schemas/designos.kit.schema.v2.json";
import designSchema from "../../../schemas/designos.design.schema.json";
import corePackage from "../../../packages/core/package.json";
import cliPackage from "../package.json";

export interface KitValidationDiagnostic {
  severity: "error" | "warning" | "info";
  code: string;
  path?: string;
  message: string;
}

export interface KitValidationResult {
  valid: boolean;
  diagnostics: KitValidationDiagnostic[];
}

interface KitComponent {
  type: string;
  source: string;
  exportName: string;
  manifest: string;
}

interface KitManifest {
  schemaVersion: "1" | "2";
  id: string;
  name: string;
  version: string;
  compilerProject: string;
  designos: { kit: string; core?: string; compiler?: string; editor?: string };
  components: KitComponent[];
  design?: { manifest: string };
  editor?: { catalog?: string; previews?: Record<string, string> };
}

interface DesignOption {
  value: string;
  label: string;
}

interface DesignToken {
  id: string;
  label: string;
  type: "color" | "font-family" | "number" | "select";
  default: string | number;
  cssVariable: string;
  options?: DesignOption[];
  min?: number;
  max?: number;
  step?: number;
}

interface DesignPreset {
  id: string;
  name: string;
  values: Record<string, string | number>;
}

interface DesignManifest {
  schemaVersion: "1";
  name: string;
  tokens: DesignToken[];
  presets: DesignPreset[];
}

interface ResolvedKitComponent {
  definition: KitComponent;
  sourcePath?: string;
  manifestPath?: string;
}

interface ResolvedProjectComponent {
  source?: string;
  manifest?: string;
  exportName?: string;
  manifestType?: string;
}

const schemaValidators = (() => {
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  addFormats(ajv);
  return {
    "1": ajv.compile(kitSchemaV1),
    "2": ajv.compile(kitSchemaV2),
    design: ajv.compile(designSchema),
  };
})();

const CURRENT_TOOL_VERSIONS: Record<string, string | undefined> = {
  core: corePackage.version,
  compiler: cliPackage.version,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function collectSourceImports(sourceText: string): string[] {
  const ast = parseTypeScriptSource(sourceText, {
    sourceType: "module",
    plugins: ["typescript", "jsx"],
  });
  const importPaths = new Set<string>();
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      for (const item of value) visit(item);
      return;
    }
    if (!isRecord(value)) return;

    const source = value.source;
    if (
      (value.type === "ImportDeclaration" ||
        value.type === "ExportNamedDeclaration" ||
        value.type === "ExportAllDeclaration") &&
      isRecord(source) &&
      typeof source.value === "string"
    ) {
      importPaths.add(source.value);
    }
    if (
      value.type === "ImportExpression" &&
      isRecord(source) &&
      typeof source.value === "string"
    ) {
      importPaths.add(source.value);
    }
    if (value.type === "CallExpression" && Array.isArray(value.arguments)) {
      const callee = value.callee;
      const isImport = isRecord(callee) && callee.type === "Import";
      const isRequire =
        isRecord(callee) &&
        callee.type === "Identifier" &&
        callee.name === "require";
      const firstArgument = value.arguments[0];
      if (
        (isImport || isRequire) &&
        isRecord(firstArgument) &&
        typeof firstArgument.value === "string"
      ) {
        importPaths.add(firstArgument.value);
      }
    }

    for (const [key, nested] of Object.entries(value)) {
      if (
        [
          "loc",
          "start",
          "end",
          "extra",
          "comments",
          "leadingComments",
          "trailingComments",
          "innerComments",
        ].includes(key)
      )
        continue;
      visit(nested);
    }
  };
  visit(ast.program);
  return [...importPaths];
}

function isWithin(root: string, candidate: string): boolean {
  const pathFromRoot = relative(root, candidate);
  return (
    pathFromRoot === "" ||
    (pathFromRoot !== ".." &&
      !pathFromRoot.startsWith(`..${sep}`) &&
      !isAbsolute(pathFromRoot))
  );
}

function isSafeRelativePath(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    !value.startsWith("/") &&
    !value.includes("\\") &&
    !value.includes("\0") &&
    !/^[A-Za-z]:/.test(value) &&
    value
      .split("/")
      .every(
        (segment) => segment.length > 0 && segment !== "." && segment !== "..",
      )
  );
}

function addError(
  diagnostics: KitValidationDiagnostic[],
  code: string,
  message: string,
  path?: string,
): void {
  diagnostics.push({
    severity: "error",
    code,
    message,
    ...(path ? { path } : {}),
  });
}

async function readJsonFile(
  path: string,
  displayPath: string,
  diagnostics: KitValidationDiagnostic[],
): Promise<unknown | undefined> {
  let text: string;
  try {
    text = await readFile(path, "utf8");
  } catch (cause) {
    addError(
      diagnostics,
      "KIT_FILE_READ_FAILED",
      `Unable to read ${displayPath}: ${cause instanceof Error ? cause.message : String(cause)}`,
      displayPath,
    );
    return undefined;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch (cause) {
    addError(
      diagnostics,
      "KIT_JSON_INVALID",
      `Invalid JSON in ${displayPath}: ${cause instanceof Error ? cause.message : String(cause)}`,
      displayPath,
    );
    return undefined;
  }
}

async function resolveRootFile(
  rootRealPath: string,
  pathValue: unknown,
  displayPath: string,
  diagnostics: KitValidationDiagnostic[],
): Promise<string | undefined> {
  if (!isSafeRelativePath(pathValue)) {
    addError(
      diagnostics,
      "KIT_PATH_INVALID",
      "Expected a normalized package-relative path without traversal, absolute segments, or backslashes.",
      displayPath,
    );
    return undefined;
  }
  const candidate = resolve(rootRealPath, pathValue);
  if (!isWithin(rootRealPath, candidate)) {
    addError(
      diagnostics,
      "KIT_PATH_ESCAPES_ROOT",
      "Path resolves outside the kit package root.",
      displayPath,
    );
    return undefined;
  }
  return resolveExistingFile(rootRealPath, candidate, displayPath, diagnostics);
}

async function resolveNestedFile(
  rootRealPath: string,
  baseDirectory: string,
  pathValue: unknown,
  displayPath: string,
  diagnostics: KitValidationDiagnostic[],
): Promise<string | undefined> {
  if (
    typeof pathValue !== "string" ||
    pathValue.length === 0 ||
    pathValue.includes("\\") ||
    pathValue.includes("\0") ||
    pathValue.startsWith("/") ||
    /^[A-Za-z]:/.test(pathValue)
  ) {
    addError(
      diagnostics,
      "KIT_ADAPTER_PATH_INVALID",
      "Expected a relative adapter reference without an absolute path or backslashes.",
      displayPath,
    );
    return undefined;
  }
  const candidate = resolve(baseDirectory, pathValue);
  if (!isWithin(rootRealPath, candidate)) {
    addError(
      diagnostics,
      "KIT_PATH_ESCAPES_ROOT",
      "Adapter reference resolves outside the kit package root.",
      displayPath,
    );
    return undefined;
  }
  return resolveExistingFile(rootRealPath, candidate, displayPath, diagnostics);
}

async function resolveExistingFile(
  rootRealPath: string,
  candidate: string,
  displayPath: string,
  diagnostics: KitValidationDiagnostic[],
): Promise<string | undefined> {
  let candidateRealPath: string;
  try {
    candidateRealPath = await realpath(candidate);
  } catch (cause) {
    addError(
      diagnostics,
      "KIT_FILE_NOT_FOUND",
      `Referenced file does not exist or cannot be resolved: ${cause instanceof Error ? cause.message : String(cause)}`,
      displayPath,
    );
    return undefined;
  }
  if (!isWithin(rootRealPath, candidateRealPath)) {
    addError(
      diagnostics,
      "KIT_PATH_SYMLINK_ESCAPE",
      "Referenced path resolves through a symlink outside the kit package root.",
      displayPath,
    );
    return undefined;
  }
  try {
    const info = await stat(candidateRealPath);
    if (!info.isFile()) {
      addError(
        diagnostics,
        "KIT_FILE_NOT_REGULAR",
        "Referenced path must resolve to a regular file.",
        displayPath,
      );
      return undefined;
    }
  } catch (cause) {
    addError(
      diagnostics,
      "KIT_FILE_STAT_FAILED",
      `Unable to inspect referenced file: ${cause instanceof Error ? cause.message : String(cause)}`,
      displayPath,
    );
    return undefined;
  }
  return candidateRealPath;
}

function validateCompatibility(
  manifest: KitManifest,
  diagnostics: KitValidationDiagnostic[],
): void {
  for (const [name, range] of Object.entries(manifest.designos)) {
    if (
      typeof range !== "string" ||
      range.trim().length === 0 ||
      semver.validRange(range) === null
    ) {
      addError(
        diagnostics,
        "KIT_COMPATIBILITY_RANGE_INVALID",
        `Invalid SemVer compatibility range: ${JSON.stringify(range)}.`,
        `designos.${name}`,
      );
      continue;
    }
    const currentVersion =
      name === "kit"
        ? manifest.schemaVersion === "2"
          ? "2.0.0"
          : "1.0.0"
        : CURRENT_TOOL_VERSIONS[name];
    if (!currentVersion && name === "editor") {
      diagnostics.push({
        severity: "info",
        code: "KIT_COMPATIBILITY_VERSION_UNAVAILABLE",
        path: `designos.${name}`,
        message:
          "The editor compatibility range is syntactically valid, but this CLI has no current editor version to compare against.",
      });
    }
    if (currentVersion && !semver.satisfies(currentVersion, range)) {
      diagnostics.push({
        severity: "warning",
        code: "KIT_COMPATIBILITY_MISMATCH",
        path: `designos.${name}`,
        message: `Declared range ${JSON.stringify(range)} does not include the current ${name} version ${currentVersion}.`,
      });
    }
  }
}

function convertCompilerDiagnostic(
  diagnostic: Diagnostic,
): KitValidationDiagnostic {
  return {
    severity: diagnostic.severity,
    code: diagnostic.code,
    message: diagnostic.message,
    ...(diagnostic.path ? { path: `compilerProject.${diagnostic.path}` } : {}),
  };
}

function validateSemverPackageVersion(
  version: unknown,
  path: string,
  diagnostics: KitValidationDiagnostic[],
): void {
  if (
    typeof version !== "string" ||
    semver.valid(version, { loose: false }) !== version
  ) {
    addError(
      diagnostics,
      "KIT_PACKAGE_VERSION_INVALID",
      "Package version must be a strict SemVer 2.0.0 version.",
      path,
    );
  }
}

async function validateEditorAdapters(
  rootRealPath: string,
  manifest: KitManifest,
  components: ResolvedKitComponent[],
  diagnostics: KitValidationDiagnostic[],
): Promise<void> {
  const editor = manifest.editor;
  if (!editor) return;
  const componentsByType = new Map(
    components.map((component) => [component.definition.type, component]),
  );
  const previewPaths = new Map<string, string>();

  for (const [type, pathValue] of Object.entries(editor.previews ?? {})) {
    if (!componentsByType.has(type)) {
      addError(
        diagnostics,
        "KIT_EDITOR_PREVIEW_TYPE_UNKNOWN",
        `Editor preview is declared for unknown component type ${JSON.stringify(type)}.`,
        `editor.previews.${type}`,
      );
    }
    const previewPath = await resolveRootFile(
      rootRealPath,
      pathValue,
      `editor.previews.${type}`,
      diagnostics,
    );
    if (previewPath) previewPaths.set(type, previewPath);
  }

  if (!editor.catalog) return;
  const catalogRealPath = await resolveRootFile(
    rootRealPath,
    editor.catalog,
    "editor.catalog",
    diagnostics,
  );
  if (!catalogRealPath) return;
  const catalogValue = await readJsonFile(
    catalogRealPath,
    editor.catalog,
    diagnostics,
  );
  if (!isRecord(catalogValue)) {
    addError(
      diagnostics,
      "KIT_EDITOR_CATALOG_INVALID",
      "Editor catalog must be a JSON object.",
      "editor.catalog",
    );
    return;
  }
  if (catalogValue.schemaVersion !== "1") {
    addError(
      diagnostics,
      "KIT_EDITOR_CATALOG_SCHEMA_VERSION_UNSUPPORTED",
      'Editor catalog schemaVersion must be "1".',
      "editor.catalog.schemaVersion",
    );
  }
  if (!Array.isArray(catalogValue.components)) {
    addError(
      diagnostics,
      "KIT_EDITOR_CATALOG_COMPONENTS_INVALID",
      "Editor catalog components must be an array.",
      "editor.catalog.components",
    );
    return;
  }

  const catalogBase = dirname(resolve(rootRealPath, editor.catalog));
  const seenTypes = new Set<string>();
  const catalogPreviewTypes = new Set<string>();
  for (const [index, value] of catalogValue.components.entries()) {
    const prefix = `editor.catalog.components[${index}]`;
    if (
      !isRecord(value) ||
      typeof value.type !== "string" ||
      typeof value.manifest !== "string"
    ) {
      addError(
        diagnostics,
        "KIT_EDITOR_CATALOG_ENTRY_INVALID",
        "Catalog entry requires string type and manifest fields.",
        prefix,
      );
      continue;
    }
    const { type } = value;
    if (seenTypes.has(type))
      addError(
        diagnostics,
        "KIT_EDITOR_CATALOG_TYPE_DUPLICATE",
        `Duplicate editor catalog component type ${JSON.stringify(type)}.`,
        `${prefix}.type`,
      );
    seenTypes.add(type);
    const kitComponent = componentsByType.get(type);
    if (!kitComponent) {
      addError(
        diagnostics,
        "KIT_EDITOR_CATALOG_TYPE_UNKNOWN",
        `Editor catalog references unknown component type ${JSON.stringify(type)}.`,
        `${prefix}.type`,
      );
    }

    const catalogManifest = await resolveNestedFile(
      rootRealPath,
      catalogBase,
      value.manifest,
      `${prefix}.manifest`,
      diagnostics,
    );
    if (
      catalogManifest &&
      kitComponent?.manifestPath &&
      catalogManifest !== kitComponent.manifestPath
    ) {
      addError(
        diagnostics,
        "KIT_EDITOR_CATALOG_MANIFEST_MISMATCH",
        "Catalog manifest reference does not identify the kit inventory manifest for this component type.",
        `${prefix}.manifest`,
      );
    }

    if (value.preview !== undefined) {
      if (typeof value.preview !== "string") {
        addError(
          diagnostics,
          "KIT_EDITOR_CATALOG_PREVIEW_INVALID",
          "Catalog preview reference must be a string.",
          `${prefix}.preview`,
        );
        continue;
      }
      catalogPreviewTypes.add(type);
      const preview = await resolveNestedFile(
        rootRealPath,
        catalogBase,
        value.preview,
        `${prefix}.preview`,
        diagnostics,
      );
      const declaredPreview = previewPaths.get(type);
      if (!declaredPreview) {
        addError(
          diagnostics,
          "KIT_EDITOR_PREVIEW_UNDECLARED",
          "Catalog preview must also be declared in designos.kit.json editor.previews.",
          `${prefix}.preview`,
        );
      } else if (preview && preview !== declaredPreview) {
        addError(
          diagnostics,
          "KIT_EDITOR_PREVIEW_MISMATCH",
          "Catalog preview reference does not match editor.previews for this component type.",
          `${prefix}.preview`,
        );
      }
    } else if (previewPaths.has(type)) {
      addError(
        diagnostics,
        "KIT_EDITOR_PREVIEW_MISSING_FROM_CATALOG",
        "The kit declares a preview for this component but the catalog entry omits it.",
        `${prefix}.preview`,
      );
    }
  }

  for (const type of previewPaths.keys()) {
    if (!catalogPreviewTypes.has(type)) {
      addError(
        diagnostics,
        "KIT_EDITOR_PREVIEW_NOT_IN_CATALOG",
        `Declared editor preview for ${JSON.stringify(type)} is not referenced by the catalog.`,
        `editor.previews.${type}`,
      );
    }
  }
}

function isValidDesignValue(token: DesignToken, value: unknown): boolean {
  switch (token.type) {
    case "color":
      return (
        typeof value === "string" &&
        /^#(?:[A-Fa-f0-9]{3}|[A-Fa-f0-9]{4}|[A-Fa-f0-9]{6}|[A-Fa-f0-9]{8})$/.test(
          value,
        )
      );
    case "font-family":
    case "select":
      return (
        typeof value === "string" &&
        (token.options ?? []).some((option) => option.value === value)
      );
    case "number":
      return (
        typeof value === "number" &&
        Number.isFinite(value) &&
        token.min !== undefined &&
        token.max !== undefined &&
        token.step !== undefined &&
        token.step > 0 &&
        value >= token.min &&
        value <= token.max &&
        Math.abs(
          (value - token.min) / token.step -
            Math.round((value - token.min) / token.step),
        ) < 1e-9
      );
  }
}

function validateDesignSemantics(
  design: DesignManifest,
  diagnostics: KitValidationDiagnostic[],
): void {
  const tokensById = new Map<string, DesignToken>();
  const tokenIds = new Set<string>();
  const cssVariables = new Set<string>();

  for (const [index, token] of design.tokens.entries()) {
    const path = `design.tokens[${index}]`;
    if (tokenIds.has(token.id)) {
      addError(
        diagnostics,
        "KIT_DESIGN_TOKEN_ID_DUPLICATE",
        `Duplicate design token ID ${JSON.stringify(token.id)}.`,
        `${path}.id`,
      );
    } else {
      tokenIds.add(token.id);
      tokensById.set(token.id, token);
    }
    if (cssVariables.has(token.cssVariable)) {
      addError(
        diagnostics,
        "KIT_DESIGN_CSS_VARIABLE_DUPLICATE",
        `CSS variable ${JSON.stringify(token.cssVariable)} is assigned to more than one design token.`,
        `${path}.cssVariable`,
      );
    }
    cssVariables.add(token.cssVariable);

    if (token.type === "number" && token.min! > token.max!) {
      addError(
        diagnostics,
        "KIT_DESIGN_NUMBER_RANGE_INVALID",
        "Numeric token minimum must not exceed its maximum.",
        `${path}.min`,
      );
    }

    const optionValues = new Set<string>();
    for (const [optionIndex, option] of (token.options ?? []).entries()) {
      if (optionValues.has(option.value)) {
        addError(
          diagnostics,
          "KIT_DESIGN_OPTION_VALUE_DUPLICATE",
          `Duplicate option value ${JSON.stringify(option.value)} for token ${JSON.stringify(token.id)}.`,
          `${path}.options[${optionIndex}].value`,
        );
      }
      optionValues.add(option.value);
    }

    if (!isValidDesignValue(token, token.default)) {
      addError(
        diagnostics,
        "KIT_DESIGN_DEFAULT_INVALID",
        `Default value is not valid for ${token.type} token ${JSON.stringify(token.id)}.`,
        `${path}.default`,
      );
    }
  }

  const presetIds = new Set<string>();
  for (const [index, preset] of design.presets.entries()) {
    const path = `design.presets[${index}]`;
    if (presetIds.has(preset.id)) {
      addError(
        diagnostics,
        "KIT_DESIGN_PRESET_ID_DUPLICATE",
        `Duplicate design preset ID ${JSON.stringify(preset.id)}.`,
        `${path}.id`,
      );
    }
    presetIds.add(preset.id);

    for (const token of tokensById.values()) {
      if (!Object.hasOwn(preset.values, token.id)) {
        addError(
          diagnostics,
          "KIT_DESIGN_PRESET_VALUE_MISSING",
          `Preset ${JSON.stringify(preset.id)} must define a value for token ${JSON.stringify(token.id)}.`,
          `${path}.values.${token.id}`,
        );
      } else if (!isValidDesignValue(token, preset.values[token.id])) {
        addError(
          diagnostics,
          "KIT_DESIGN_PRESET_VALUE_INVALID",
          `Preset value is not valid for ${token.type} token ${JSON.stringify(token.id)}.`,
          `${path}.values.${token.id}`,
        );
      }
    }
    for (const tokenId of Object.keys(preset.values)) {
      if (!tokensById.has(tokenId)) {
        addError(
          diagnostics,
          "KIT_DESIGN_PRESET_VALUE_UNKNOWN",
          `Preset ${JSON.stringify(preset.id)} references unknown token ${JSON.stringify(tokenId)}.`,
          `${path}.values.${tokenId}`,
        );
      }
    }
  }
}

async function validateDesignManifest(
  rootRealPath: string,
  manifest: KitManifest,
  diagnostics: KitValidationDiagnostic[],
): Promise<void> {
  if (manifest.schemaVersion !== "2" || !manifest.design) return;
  const designPath = await resolveRootFile(
    rootRealPath,
    manifest.design.manifest,
    "design.manifest",
    diagnostics,
  );
  if (!designPath) return;
  const designValue = await readJsonFile(
    designPath,
    manifest.design.manifest,
    diagnostics,
  );
  if (designValue === undefined) return;
  if (!schemaValidators.design(designValue)) {
    for (const error of schemaValidators.design.errors ?? []) {
      diagnostics.push({
        severity: "error",
        code: "KIT_DESIGN_MANIFEST_SCHEMA_INVALID",
        path: `design.manifest${error.instancePath || ""}`,
        message: `${error.message ?? "Schema constraint failed"}${error.params ? ` (${JSON.stringify(error.params)})` : ""}`,
      });
    }
    return;
  }
  validateDesignSemantics(
    designValue as unknown as DesignManifest,
    diagnostics,
  );
}

/**
 * Validates a source-kit root without compiling a target or writing artifacts.
 * Schema validation intentionally runs before any manifest-referenced file is resolved.
 */
export async function validateComponentKit(
  kitRoot: string,
): Promise<KitValidationResult> {
  const diagnostics: KitValidationDiagnostic[] = [];
  let rootRealPath: string;
  try {
    rootRealPath = await realpath(resolve(kitRoot));
    const rootInfo = await stat(rootRealPath);
    if (!rootInfo.isDirectory()) throw new Error("Kit root is not a directory");
  } catch (cause) {
    addError(
      diagnostics,
      "KIT_ROOT_INVALID",
      `Unable to access kit root: ${cause instanceof Error ? cause.message : String(cause)}`,
      ".",
    );
    return { valid: false, diagnostics };
  }

  const manifestCandidate = resolve(rootRealPath, "designos.kit.json");
  const manifestPath = await resolveExistingFile(
    rootRealPath,
    manifestCandidate,
    "designos.kit.json",
    diagnostics,
  );
  if (!manifestPath) return { valid: false, diagnostics };
  const rawManifest = await readJsonFile(
    manifestPath,
    "designos.kit.json",
    diagnostics,
  );
  if (rawManifest === undefined) return { valid: false, diagnostics };
  const rawSchemaVersion = isRecord(rawManifest)
    ? rawManifest.schemaVersion
    : undefined;
  if (
    typeof rawSchemaVersion === "string" &&
    rawSchemaVersion !== "1" &&
    rawSchemaVersion !== "2"
  ) {
    addError(
      diagnostics,
      "KIT_SCHEMA_VERSION_UNSUPPORTED",
      `Unsupported kit schemaVersion ${JSON.stringify(rawSchemaVersion)}; supported versions are "1" and "2".`,
      "schemaVersion",
    );
    return { valid: false, diagnostics };
  }
  const schemaValidator =
    rawSchemaVersion === "2" ? schemaValidators["2"] : schemaValidators["1"];
  if (!schemaValidator(rawManifest)) {
    for (const error of schemaValidator.errors ?? []) {
      diagnostics.push({
        severity: "error",
        code: "KIT_MANIFEST_SCHEMA_INVALID",
        path: error.instancePath || "$",
        message: `${error.message ?? "Schema constraint failed"}${error.params ? ` (${JSON.stringify(error.params)})` : ""}`,
      });
    }
    return { valid: false, diagnostics };
  }

  const manifest = rawManifest as unknown as KitManifest;
  validateCompatibility(manifest, diagnostics);
  await validateDesignManifest(rootRealPath, manifest, diagnostics);

  const packageCandidate = resolve(rootRealPath, "package.json");
  const packagePath = await resolveExistingFile(
    rootRealPath,
    packageCandidate,
    "package.json",
    diagnostics,
  );
  const packageValue = packagePath
    ? await readJsonFile(packagePath, "package.json", diagnostics)
    : undefined;
  if (!isRecord(packageValue)) {
    if (packageValue !== undefined)
      addError(
        diagnostics,
        "KIT_PACKAGE_JSON_INVALID",
        "Root package.json must be a JSON object.",
        "package.json",
      );
  } else {
    if (packageValue.name !== manifest.id) {
      addError(
        diagnostics,
        "KIT_PACKAGE_NAME_MISMATCH",
        `package.json name ${JSON.stringify(packageValue.name)} must exactly match kit id ${JSON.stringify(manifest.id)}.`,
        "package.json.name",
      );
    }
    if (packageValue.version !== manifest.version) {
      addError(
        diagnostics,
        "KIT_PACKAGE_VERSION_MISMATCH",
        `package.json version ${JSON.stringify(packageValue.version)} must exactly match kit version ${JSON.stringify(manifest.version)}.`,
        "package.json.version",
      );
    }
    validateSemverPackageVersion(
      packageValue.version,
      "package.json.version",
      diagnostics,
    );
  }

  const rootComponents: ResolvedKitComponent[] = [];
  const seenTypes = new Set<string>();
  const seenSources = new Set<string>();
  const seenManifests = new Set<string>();
  for (const [index, component] of manifest.components.entries()) {
    const prefix = `components[${index}]`;
    if (seenTypes.has(component.type))
      addError(
        diagnostics,
        "KIT_COMPONENT_TYPE_DUPLICATE",
        `Duplicate component type ${JSON.stringify(component.type)}.`,
        `${prefix}.type`,
      );
    seenTypes.add(component.type);
    const sourcePath = await resolveRootFile(
      rootRealPath,
      component.source,
      `${prefix}.source`,
      diagnostics,
    );
    const manifestPathValue = await resolveRootFile(
      rootRealPath,
      component.manifest,
      `${prefix}.manifest`,
      diagnostics,
    );
    if (sourcePath) {
      if (seenSources.has(sourcePath))
        addError(
          diagnostics,
          "KIT_COMPONENT_SOURCE_DUPLICATE",
          "Multiple kit inventory entries resolve to the same source file.",
          `${prefix}.source`,
        );
      seenSources.add(sourcePath);
    }
    if (manifestPathValue) {
      if (seenManifests.has(manifestPathValue))
        addError(
          diagnostics,
          "KIT_COMPONENT_MANIFEST_DUPLICATE",
          "Multiple kit inventory entries resolve to the same component manifest.",
          `${prefix}.manifest`,
        );
      seenManifests.add(manifestPathValue);
    }
    rootComponents.push({
      definition: component,
      sourcePath,
      manifestPath: manifestPathValue,
    });
  }

  const compilerProjectPath = await resolveRootFile(
    rootRealPath,
    manifest.compilerProject,
    "compilerProject",
    diagnostics,
  );
  if (!compilerProjectPath) return { valid: false, diagnostics };
  const rawProject = await readJsonFile(
    compilerProjectPath,
    manifest.compilerProject,
    diagnostics,
  );
  if (!isRecord(rawProject)) {
    if (rawProject !== undefined)
      addError(
        diagnostics,
        "KIT_COMPILER_PROJECT_INVALID",
        "Compiler project must be a JSON object.",
        "compilerProject",
      );
    return { valid: false, diagnostics };
  }
  if (rawProject.schemaVersion !== "2") {
    addError(
      diagnostics,
      "KIT_COMPILER_PROJECT_SCHEMA_VERSION_UNSUPPORTED",
      'Component-kit inventory requires a file-based compiler project with schemaVersion "2".',
      "compilerProject.schemaVersion",
    );
    return { valid: false, diagnostics };
  }
  const sourceProject = rawProject as unknown as CompilerSourceProject;
  if (!Array.isArray(sourceProject.components)) {
    addError(
      diagnostics,
      "KIT_COMPILER_PROJECT_COMPONENTS_INVALID",
      "Compiler project components must be an array.",
      "compilerProject.components",
    );
    return { valid: false, diagnostics };
  }

  const projectComponents: ResolvedProjectComponent[] = [];
  const seenProjectSources = new Set<string>();
  const seenProjectManifests = new Set<string>();
  const compilerComponents: CompilerProjectComponent[] = [];

  const projectStyles: NonNullable<CompilerProject["styles"]> = [];
  const declaredStylePaths = new Set<string>();
  const declaredAssetPaths = new Set<string>();
  const declaredOutputPaths = new Map<string, string>();
  if (
    sourceProject.styles !== undefined &&
    !Array.isArray(sourceProject.styles)
  ) {
    addError(
      diagnostics,
      "KIT_COMPILER_PROJECT_STYLES_INVALID",
      "Compiler project styles must be an array.",
      "compilerProject.styles",
    );
  }
  for (const [index, style] of (Array.isArray(sourceProject.styles)
    ? sourceProject.styles
    : []
  ).entries()) {
    const parsed = await validateProjectAsset(
      rootRealPath,
      style,
      `compilerProject.styles[${index}]`,
      diagnostics,
      declaredStylePaths,
      declaredOutputPaths,
    );
    if (parsed) projectStyles.push(parsed);
  }

  for (const [index, entry] of sourceProject.components.entries()) {
    const prefix = `compilerProject.components[${index}]`;
    if (!isRecord(entry)) {
      addError(
        diagnostics,
        "KIT_COMPILER_PROJECT_COMPONENT_INVALID",
        "Compiler project component entry must be an object.",
        prefix,
      );
      projectComponents.push({});
      continue;
    }
    const sourcePath = await resolveRootFile(
      rootRealPath,
      entry.source,
      `${prefix}.source`,
      diagnostics,
    );
    const componentManifestPath = await resolveRootFile(
      rootRealPath,
      entry.manifest,
      `${prefix}.manifest`,
      diagnostics,
    );
    if (sourcePath) {
      if (seenProjectSources.has(sourcePath))
        addError(
          diagnostics,
          "KIT_PROJECT_SOURCE_DUPLICATE",
          "Multiple compiler project entries resolve to the same source file.",
          `${prefix}.source`,
        );
      seenProjectSources.add(sourcePath);
    }
    if (componentManifestPath) {
      if (seenProjectManifests.has(componentManifestPath))
        addError(
          diagnostics,
          "KIT_PROJECT_MANIFEST_DUPLICATE",
          "Multiple compiler project entries resolve to the same manifest file.",
          `${prefix}.manifest`,
        );
      seenProjectManifests.add(componentManifestPath);
    }
    if (
      entry.exportName !== undefined &&
      typeof entry.exportName !== "string"
    ) {
      addError(
        diagnostics,
        "KIT_PROJECT_EXPORT_NAME_INVALID",
        "Compiler project exportName must be a string when provided.",
        `${prefix}.exportName`,
      );
    }

    let manifestType: string | undefined;
    let parsedManifest: ComponentManifest | undefined;
    if (componentManifestPath) {
      const value = await readJsonFile(
        componentManifestPath,
        String(entry.manifest),
        diagnostics,
      );
      if (value !== undefined) {
        const result = ComponentManifestSchema.safeParse(value);
        if (!result.success) {
          for (const issue of result.error.issues) {
            addError(
              diagnostics,
              "KIT_COMPONENT_MANIFEST_INVALID",
              `${issue.path.join(".") || "manifest"}: ${issue.message}`,
              `${prefix}.manifest`,
            );
          }
        } else {
          parsedManifest = result.data as ComponentManifest;
          manifestType = parsedManifest.type;
          for (const issue of validateComponentManifest(parsedManifest)
            .issues) {
            addError(
              diagnostics,
              "KIT_COMPONENT_MANIFEST_SEMANTIC_INVALID",
              issue.message,
              `${prefix}.manifest.${issue.path}`,
            );
          }
        }
      }
    }

    let implementation: CompilerProjectComponent["implementation"] | undefined;
    let sourceImports: string[] = [];
    if (sourcePath && typeof entry.source === "string") {
      if (!entry.source.endsWith(".lite.tsx")) {
        addError(
          diagnostics,
          "KIT_COMPONENT_SOURCE_EXTENSION_INVALID",
          "Compiler source files must use the .lite.tsx extension.",
          `${prefix}.source`,
        );
      }
      try {
        const sourceText = await readFile(sourcePath, "utf8");
        try {
          sourceImports = collectSourceImports(sourceText);
        } catch (cause) {
          addError(
            diagnostics,
            "KIT_SOURCE_IMPORT_SCAN_FAILED",
            `Unable to inspect source imports: ${cause instanceof Error ? cause.message : String(cause)}`,
            `${prefix}.source`,
          );
        }
        const component = parseMitosisSource(sourceText, {
          filePath: entry.source,
          enableBlocksSlots: true,
        });
        implementation = { kind: "mitosis", component };
        if (
          typeof entry.exportName === "string" &&
          component.name !== entry.exportName
        ) {
          addError(
            diagnostics,
            "KIT_PROJECT_EXPORT_NAME_MISMATCH",
            `exportName ${JSON.stringify(entry.exportName)} does not match parsed component name ${JSON.stringify(component.name)}.`,
            `${prefix}.exportName`,
          );
        }
      } catch (cause) {
        addError(
          diagnostics,
          "KIT_COMPONENT_SOURCE_INVALID",
          `Unable to parse compiler source: ${cause instanceof Error ? cause.message : String(cause)}`,
          `${prefix}.source`,
        );
      }
    }

    const styles: NonNullable<CompilerProjectComponent["styles"]> = [];
    if (entry.styles !== undefined && !Array.isArray(entry.styles)) {
      addError(
        diagnostics,
        "KIT_PROJECT_STYLES_INVALID",
        "Component styles must be an array.",
        `${prefix}.styles`,
      );
    }
    for (const [styleIndex, style] of (Array.isArray(entry.styles)
      ? entry.styles
      : []
    ).entries()) {
      const parsed = await validateProjectAsset(
        rootRealPath,
        style,
        `${prefix}.styles[${styleIndex}]`,
        diagnostics,
        declaredStylePaths,
        declaredOutputPaths,
      );
      if (parsed) styles.push(parsed);
    }

    const assets: NonNullable<CompilerProjectComponent["assets"]> = [];
    if (entry.assets !== undefined && !Array.isArray(entry.assets)) {
      addError(
        diagnostics,
        "KIT_PROJECT_ASSETS_INVALID",
        "Component assets must be an array.",
        `${prefix}.assets`,
      );
    }
    for (const [assetIndex, asset] of (Array.isArray(entry.assets)
      ? entry.assets
      : []
    ).entries()) {
      const parsed = await validateProjectAsset(
        rootRealPath,
        asset,
        `${prefix}.assets[${assetIndex}]`,
        diagnostics,
        declaredAssetPaths,
        declaredOutputPaths,
      );
      if (parsed) assets.push(parsed);
    }

    if (sourcePath && implementation?.kind === "mitosis") {
      await validateLocalImports(
        rootRealPath,
        dirname(sourcePath),
        sourceImports,
        declaredStylePaths,
        declaredAssetPaths,
        prefix,
        diagnostics,
      );
    }

    const outputDirectory = entry.outputDirectory;
    if (outputDirectory !== undefined && typeof outputDirectory !== "string") {
      addError(
        diagnostics,
        "KIT_PROJECT_OUTPUT_DIRECTORY_INVALID",
        "outputDirectory must be a string when provided.",
        `${prefix}.outputDirectory`,
      );
    }
    if (parsedManifest && implementation) {
      const sourceDirectory =
        typeof entry.source === "string"
          ? dirname(entry.source).split(sep).join("/")
          : ".";
      const component: CompilerProjectComponent = {
        manifest: parsedManifest,
        implementation,
        outputDirectory:
          typeof outputDirectory === "string"
            ? outputDirectory
            : sourceDirectory === "."
              ? "components"
              : sourceDirectory,
        styles,
        assets,
      };
      compilerComponents.push(component);
    }
    projectComponents.push({
      source: sourcePath,
      manifest: componentManifestPath,
      exportName:
        typeof entry.exportName === "string" ? entry.exportName : undefined,
      manifestType,
    });
  }

  for (const [outputPath, pathOwner] of declaredOutputPaths) {
    const nestedOutput = [...declaredOutputPaths.keys()].find((candidate) =>
      candidate.startsWith(`${outputPath}/`),
    );
    if (nestedOutput) {
      addError(
        diagnostics,
        "KIT_OUTPUT_PATH_FILE_DIRECTORY_CONFLICT",
        `Output path ${JSON.stringify(outputPath)} is also used as a directory prefix for ${JSON.stringify(nestedOutput)}.`,
        `${pathOwner}.outputPath`,
      );
    }
  }

  const rootComponentsByType = new Map(
    rootComponents.map((component) => [component.definition.type, component]),
  );
  const projectTypes = new Set<string>();
  for (const [index, projectComponent] of projectComponents.entries()) {
    const type = projectComponent.manifestType;
    if (!type) continue;
    if (projectTypes.has(type))
      addError(
        diagnostics,
        "KIT_PROJECT_COMPONENT_TYPE_DUPLICATE",
        `Duplicate compiler project component type ${JSON.stringify(type)}.`,
        `compilerProject.components[${index}].manifest`,
      );
    projectTypes.add(type);
    const kitComponent = rootComponentsByType.get(type);
    if (!kitComponent) {
      addError(
        diagnostics,
        "KIT_PROJECT_COMPONENT_NOT_IN_INVENTORY",
        `Compiler project component type ${JSON.stringify(type)} is missing from the kit inventory.`,
        `compilerProject.components[${index}]`,
      );
      continue;
    }
    if (
      projectComponent.source &&
      kitComponent.sourcePath &&
      projectComponent.source !== kitComponent.sourcePath
    ) {
      addError(
        diagnostics,
        "KIT_COMPONENT_SOURCE_MISMATCH",
        `Compiler project source for ${JSON.stringify(type)} does not match the package-relative inventory source.`,
        `compilerProject.components[${index}].source`,
      );
    }
    if (
      projectComponent.manifest &&
      kitComponent.manifestPath &&
      projectComponent.manifest !== kitComponent.manifestPath
    ) {
      addError(
        diagnostics,
        "KIT_COMPONENT_MANIFEST_MISMATCH",
        `Compiler project manifest for ${JSON.stringify(type)} does not match the package-relative inventory manifest.`,
        `compilerProject.components[${index}].manifest`,
      );
    }
    if (projectComponent.exportName !== kitComponent.definition.exportName) {
      addError(
        diagnostics,
        "KIT_COMPONENT_EXPORT_NAME_MISMATCH",
        `Compiler project exportName for ${JSON.stringify(type)} must match the kit inventory.`,
        `compilerProject.components[${index}].exportName`,
      );
    }
  }
  for (const [index, component] of rootComponents.entries()) {
    if (!projectTypes.has(component.definition.type)) {
      addError(
        diagnostics,
        "KIT_INVENTORY_COMPONENT_NOT_IN_PROJECT",
        `Kit inventory component type ${JSON.stringify(component.definition.type)} is missing from the compiler project.`,
        `components[${index}]`,
      );
    }
  }
  if (projectComponents.length !== rootComponents.length) {
    addError(
      diagnostics,
      "KIT_INVENTORY_PROJECT_COMPONENT_COUNT_MISMATCH",
      `Kit inventory has ${rootComponents.length} components, but compiler project has ${projectComponents.length}.`,
      "components",
    );
  }

  const compilerProject: CompilerProject = {
    schemaVersion: "1",
    components: compilerComponents,
    styles: projectStyles,
  };
  for (const diagnostic of validateCompilerProject(compilerProject)) {
    diagnostics.push(convertCompilerDiagnostic(diagnostic));
  }

  await validateEditorAdapters(
    rootRealPath,
    manifest,
    rootComponents,
    diagnostics,
  );
  return {
    valid: !diagnostics.some((diagnostic) => diagnostic.severity === "error"),
    diagnostics,
  };
}

async function validateProjectAsset(
  rootRealPath: string,
  value: unknown,
  displayPath: string,
  diagnostics: KitValidationDiagnostic[],
  declaredPaths?: Set<string>,
  declaredOutputPaths?: Map<string, string>,
): Promise<{ source: string; outputPath?: string } | undefined> {
  if (!isRecord(value) || typeof value.source !== "string") {
    addError(
      diagnostics,
      "KIT_PROJECT_ASSET_INVALID",
      "Asset reference requires a project-relative source path.",
      displayPath,
    );
    return undefined;
  }
  const sourcePath = await resolveRootFile(
    rootRealPath,
    value.source,
    `${displayPath}.source`,
    diagnostics,
  );
  let outputPath: string | undefined;
  if (value.outputPath !== undefined) {
    if (!isSafeRelativePath(value.outputPath)) {
      addError(
        diagnostics,
        "KIT_PROJECT_ASSET_OUTPUT_PATH_INVALID",
        "Asset outputPath must be a normalized relative path.",
        `${displayPath}.outputPath`,
      );
    } else {
      outputPath = value.outputPath;
    }
  }
  if (!sourcePath) return undefined;
  declaredPaths?.add(sourcePath);
  const effectiveOutputPath = outputPath ?? value.source;
  const outputKey = effectiveOutputPath.toLowerCase();
  const existingOutput = declaredOutputPaths?.get(outputKey);
  if (existingOutput) {
    addError(
      diagnostics,
      "KIT_OUTPUT_PATH_DUPLICATE",
      `Output path ${JSON.stringify(effectiveOutputPath)} is already declared by ${existingOutput}.`,
      `${displayPath}.outputPath`,
    );
  } else {
    declaredOutputPaths?.set(outputKey, displayPath);
  }
  return { source: value.source, ...(outputPath ? { outputPath } : {}) };
}

async function validateLocalImports(
  rootRealPath: string,
  sourceDirectory: string,
  imports: string[],
  declaredStyles: Set<string>,
  declaredAssets: Set<string>,
  componentPath: string,
  diagnostics: KitValidationDiagnostic[],
): Promise<void> {
  for (const [index, importEntry] of imports.entries()) {
    const importPath = importEntry;
    if (!importPath.startsWith(".")) {
      if (isAbsolute(importPath) || /^[A-Za-z]:/.test(importPath)) {
        addError(
          diagnostics,
          "KIT_SOURCE_IMPORT_ABSOLUTE_INVALID",
          "Local source imports must not use absolute filesystem paths.",
          `${componentPath}.source.imports[${index}]`,
        );
      }
      continue;
    }

    const candidates = [importPath];
    if (!extname(importPath)) {
      candidates.push(
        `${importPath}.lite.tsx`,
        `${importPath}.tsx`,
        `${importPath}.ts`,
        `${importPath}.jsx`,
        `${importPath}.js`,
        `${importPath}.css`,
      );
    }
    let resolvedImport: string | undefined;
    let escapedRoot = false;
    for (const candidatePath of candidates) {
      const candidate = resolve(sourceDirectory, candidatePath);
      if (!isWithin(rootRealPath, candidate)) {
        escapedRoot = true;
        addError(
          diagnostics,
          "KIT_SOURCE_IMPORT_ESCAPES_ROOT",
          "Local source import resolves outside the kit package root.",
          `${componentPath}.source.imports[${index}]`,
        );
        break;
      }
      try {
        const candidateRealPath = await realpath(candidate);
        if (!isWithin(rootRealPath, candidateRealPath)) {
          escapedRoot = true;
          addError(
            diagnostics,
            "KIT_SOURCE_IMPORT_SYMLINK_ESCAPE",
            "Local source import resolves through a symlink outside the kit package root.",
            `${componentPath}.source.imports[${index}]`,
          );
          break;
        }
        if ((await stat(candidateRealPath)).isFile()) {
          resolvedImport = candidateRealPath;
          break;
        }
      } catch {
        // Try the next conventional extension before reporting the missing import.
      }
    }
    if (!resolvedImport) {
      if (!escapedRoot) {
        addError(
          diagnostics,
          "KIT_SOURCE_IMPORT_NOT_FOUND",
          `Local source import ${JSON.stringify(importPath)} does not resolve to a file inside the kit package.`,
          `${componentPath}.source.imports[${index}]`,
        );
      }
      continue;
    }

    const extension = extname(resolvedImport).toLowerCase();
    if (extension === ".css" && !declaredStyles.has(resolvedImport)) {
      addError(
        diagnostics,
        "KIT_LOCAL_STYLE_UNDECLARED",
        `Imported stylesheet ${JSON.stringify(importPath)} must be declared in compiler-project styles.`,
        `${componentPath}.source.imports[${index}]`,
      );
    }
    if (
      [
        ".avif",
        ".gif",
        ".jpeg",
        ".jpg",
        ".png",
        ".svg",
        ".webp",
        ".woff",
        ".woff2",
        ".ttf",
        ".otf",
      ].includes(extension) &&
      !declaredAssets.has(resolvedImport)
    ) {
      addError(
        diagnostics,
        "KIT_LOCAL_ASSET_UNDECLARED",
        `Imported asset ${JSON.stringify(importPath)} must be declared in compiler-project assets.`,
        `${componentPath}.source.imports[${index}]`,
      );
    }
  }
}
