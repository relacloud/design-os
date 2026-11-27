import { copyFile, lstat, mkdir, readFile, realpath, rename, rm, stat, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import {
  compileProject,
  createMitosisCompiler,
  parseMitosisSource,
  validateCompilerProject,
} from "@designos/compiler-core";
import { bladeTarget } from "@designos/compiler-blade";
import type { CompilerProject, CompilerSourceProject, CompilerTarget } from "@designos/compiler-core";
import { validateComponentKit } from "./kit-validator";

export interface CliOutput {
  log(message: string): void;
  error(message: string): void;
}

interface CompileArguments {
  help?: false;
  target: string;
  config: string;
  outDir?: string;
  projectRoot?: string;
  targetOptions: Record<string, unknown>;
}

const HELP = `DesignOS compiler CLI

Usage:
  designos compile --target <target> [options]
  designos kit validate [--root <directory>]

Options:
  --target <target>          Registered target name (for example react or vue)
  --config <file>            Project JSON file (default: designos.project.json)
  --project-root <directory> Root for config asset paths (default: current directory)
  --out-dir <directory>      Output directory inside dist (default: dist/designos/<target>)
  --target-option key=value   Pass a target-specific option; repeatable, values parse as JSON
  --help                     Show this help
`;

const KIT_HELP = `DesignOS component-kit validator

Usage:
  designos kit validate [--root <directory>]

Options:
  --root <directory>  Kit package root (default: current directory)
  --help              Show this help

Validation is read-only and does not compile a target or write artifacts.
`;

interface KitValidateArguments {
  help?: false;
  root?: string;
}

function parseKitArguments(args: string[]): KitValidateArguments | { help: true } {
  if (args.length === 0 || args[0] === "--help" || args[0] === "help") return { help: true };
  if (args[0] !== "validate") throw new Error(`Unknown kit command: ${args[0]}\n\n${KIT_HELP}`);

  const options: KitValidateArguments = {};
  for (let index = 1; index < args.length; index += 1) {
    const flag = args[index];
    if (flag === "--help") return { help: true };
    if (flag !== "--root") throw new Error(`Unknown option: ${flag}\n\n${KIT_HELP}`);
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new Error(`Missing value for ${flag}`);
    options.root = value;
    index += 1;
  }
  return options;
}

async function runKitCommand(args: string[], output: CliOutput, cwd: string): Promise<number> {
  const parsed = parseKitArguments(args);
  if ("help" in parsed) {
    output.log(KIT_HELP);
    return 0;
  }
  const result = await validateComponentKit(resolve(cwd, parsed.root ?? "."));
  printDiagnostics(output, result.diagnostics);
  if (!result.valid) return 1;
  output.log("Component kit validation passed. No target compilation or output generation was run.");
  return 0;
}

function parseTargetOption(value: string): [string, unknown] {
  const separator = value.indexOf("=");
  if (separator < 1) throw new Error(`Invalid --target-option ${JSON.stringify(value)}; expected key=value`);
  const key = value.slice(0, separator).trim();
  if (!key) throw new Error("--target-option key must not be empty");
  const raw = value.slice(separator + 1);
  try {
    return [key, JSON.parse(raw) as unknown];
  } catch {
    return [key, raw];
  }
}

function parseArguments(args: string[]): CompileArguments | { help: true } {
  if (args.length === 0 || args[0] === "--help" || args[0] === "help") return { help: true };
  if (args[0] !== "compile") throw new Error(`Unknown command: ${args[0]}\n\n${HELP}`);

  const options: Omit<CompileArguments, "target"> & { target?: string } = {
    config: "designos.project.json",
    targetOptions: {},
  };

  for (let index = 1; index < args.length; index += 1) {
    const flag = args[index];
    if (flag === "--help") return { help: true };
    if (!["--target", "--config", "--out-dir", "--project-root", "--target-option"].includes(flag)) {
      throw new Error(`Unknown option: ${flag}\n\n${HELP}`);
    }
    const value = args[index + 1];
    if (!value || value.startsWith("--")) throw new Error(`Missing value for ${flag}`);
    index += 1;

    if (flag === "--target") options.target = value;
    else if (flag === "--config") options.config = value;
    else if (flag === "--out-dir") options.outDir = value;
    else if (flag === "--project-root") options.projectRoot = value;
    else {
      const [key, targetValue] = parseTargetOption(value);
      options.targetOptions[key] = targetValue;
    }
  }

  if (!options.target) throw new Error("Missing required --target option");
  return options as CompileArguments;
}

function isWithin(root: string, candidate: string): boolean {
  const pathFromRoot = relative(root, candidate);
  return pathFromRoot === "" || (pathFromRoot !== ".." && !pathFromRoot.startsWith(`..${sep}`) && !isAbsolute(pathFromRoot));
}

function isSafeRelativePath(value: string): boolean {
  return value.length > 0
    && !value.startsWith("/")
    && !value.includes("\\")
    && !/^[A-Za-z]:/.test(value)
    && value.split("/").every((segment) => segment.length > 0 && segment !== "." && segment !== "..");
}

async function ensureDirectoryWithoutSymlinks(root: string, relativeDirectory: string): Promise<string> {
  let current = root;
  for (const segment of relativeDirectory ? relativeDirectory.split(sep).filter(Boolean) : []) {
    current = join(current, segment);
    try {
      const entry = await lstat(current);
      if (entry.isSymbolicLink() || !entry.isDirectory()) {
        throw new Error(`Output path contains a non-directory or symbolic link: ${current}`);
      }
    } catch (cause) {
      if ((cause as NodeJS.ErrnoException).code !== "ENOENT") throw cause;
      await mkdir(current);
    }
  }
  return current;
}

async function prepareOutputRoot(projectRoot: string, outputArgument: string): Promise<string> {
  const distPath = resolve(projectRoot, "dist");
  const requestedOutput = resolve(projectRoot, outputArgument);
  if (requestedOutput === distPath || !isWithin(distPath, requestedOutput)) {
    throw new Error("--out-dir must be a dedicated subdirectory inside the project dist directory");
  }

  await mkdir(distPath, { recursive: true });
  const rootRealPath = await realpath(projectRoot);
  const distRealPath = await realpath(distPath);
  if (!isWithin(rootRealPath, distRealPath)) throw new Error("The project dist directory resolves outside the project root");

  const relativeOutput = relative(distPath, requestedOutput);
  if (!relativeOutput || relativeOutput === ".." || relativeOutput.startsWith(`..${sep}`) || isAbsolute(relativeOutput)) {
    throw new Error("--out-dir must resolve to a subdirectory inside dist");
  }
  return ensureDirectoryWithoutSymlinks(distRealPath, relativeOutput);
}

async function resolveProjectAsset(projectRoot: string, projectRootReal: string, source: string): Promise<string> {
  if (!isSafeRelativePath(source)) throw new Error(`Asset source is not a safe project-relative path: ${source}`);
  const candidate = resolve(projectRoot, source);
  if (!isWithin(projectRoot, candidate)) throw new Error(`Asset source escapes project root: ${source}`);
  const sourceRealPath = await realpath(candidate);
  if (!isWithin(projectRootReal, sourceRealPath)) throw new Error(`Asset source resolves outside project root: ${source}`);
  const info = await stat(sourceRealPath);
  if (!info.isFile()) throw new Error(`Asset source is not a file: ${source}`);
  return sourceRealPath;
}

async function loadCompilerProject(config: unknown, projectRoot: string, projectRootReal: string): Promise<CompilerProject> {
  if (!config || typeof config !== "object") throw new Error("Compiler project config must be a JSON object");
  const schemaVersion = (config as { schemaVersion?: unknown }).schemaVersion;
  if (schemaVersion === "1") return config as CompilerProject;
  if (schemaVersion !== "2") throw new Error(`Unsupported project schemaVersion ${JSON.stringify(schemaVersion)}; expected \"1\" (IR) or \"2\" (TSX source)`);

  const sourceProject = config as CompilerSourceProject;
  if (!Array.isArray(sourceProject.components)) throw new Error("Source project components must be an array");
  if (!Array.isArray(sourceProject.styles ?? [])) throw new Error("Source project styles must be an array");
  const styles = await Promise.all((sourceProject.styles ?? []).map(async (style, index) => {
    if (!style || typeof style.source !== "string" || (style.outputPath !== undefined && typeof style.outputPath !== "string")) {
      throw new Error(`styles[${index}] requires a project-relative source and optional outputPath`);
    }
    await resolveProjectAsset(projectRoot, projectRootReal, style.source);
    return style;
  }));
  const components = await Promise.all(sourceProject.components.map(async (entry, index) => {
    const prefix = `components[${index}]`;
    if (!entry || typeof entry.source !== "string" || typeof entry.manifest !== "string") {
      throw new Error(`${prefix} requires project-relative source and manifest paths`);
    }
    if (!entry.source.endsWith(".lite.tsx")) {
      throw new Error(`${prefix}.source must reference a .lite.tsx authoring file`);
    }
    const sourcePath = await resolveProjectAsset(projectRoot, projectRootReal, entry.source);
    const manifestPath = await resolveProjectAsset(projectRoot, projectRootReal, entry.manifest);
    let manifest: unknown;
    try {
      manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    } catch (cause) {
      throw new Error(`Unable to read JSON manifest ${entry.manifest}: ${cause instanceof Error ? cause.message : String(cause)}`, { cause });
    }
    const source = await readFile(sourcePath, "utf8");
    const implementation = parseMitosisSource(source, { filePath: entry.source, enableBlocksSlots: true });
    if (entry.exportName && implementation.name !== entry.exportName) {
      throw new Error(`${prefix}.exportName is ${JSON.stringify(entry.exportName)}, but Mitosis parsed ${JSON.stringify(implementation.name)} from ${entry.source}`);
    }
    if (!Array.isArray(entry.styles ?? []) || !Array.isArray(entry.assets ?? [])) {
      throw new Error(`${prefix}.styles and ${prefix}.assets must be arrays of project-relative file references`);
    }
    const sourceDirectory = dirname(entry.source).split(sep).join("/");
    return {
      manifest: manifest as CompilerProject["components"][number]["manifest"],
      implementation: { kind: "mitosis" as const, component: implementation },
      outputDirectory: entry.outputDirectory ?? (sourceDirectory === "." ? "components" : sourceDirectory),
      styles: entry.styles ?? [],
      assets: entry.assets ?? [],
    };
  }));
  return { schemaVersion: "1", components, styles };
}

async function writeArtifact(outputRoot: string, relativePath: string, contents: string | Uint8Array): Promise<void> {
  if (!isSafeRelativePath(relativePath)) throw new Error(`Unsafe generated output path: ${relativePath}`);
  const parts = relativePath.split("/");
  const directory = parts.slice(0, -1).join(sep);
  const parent = await ensureDirectoryWithoutSymlinks(outputRoot, directory);
  const destination = join(parent, parts.at(-1)!);
  try {
    const existing = await lstat(destination);
    if (existing.isSymbolicLink() || !existing.isFile()) throw new Error(`Generated output is not a regular file: ${relativePath}`);
  } catch (cause) {
    if ((cause as NodeJS.ErrnoException).code !== "ENOENT") throw cause;
  }

  const temporary = `${destination}.designos-${randomUUID()}.tmp`;
  try {
    const output = typeof contents === "string" && relativePath.endsWith(".tsx")
      ? `// @ts-nocheck -- generated Mitosis output; target prop types are not yet preserved.\n${contents}`
      : contents;
    await writeFile(temporary, output);
    await rename(temporary, destination);
  } catch (cause) {
    await rm(temporary, { force: true });
    throw cause;
  }
}

function printDiagnostics(output: CliOutput, diagnostics: { severity: string; code: string; path?: string; message: string }[]): void {
  for (const diagnostic of diagnostics) {
    const formatted = `${diagnostic.severity.toUpperCase()} ${diagnostic.code}${diagnostic.path ? ` (${diagnostic.path})` : ""}: ${diagnostic.message}`;
    if (diagnostic.severity === "error") output.error(formatted);
    else output.log(formatted);
  }
}

export async function runCli(args: string[], output: CliOutput = console, cwd = process.cwd()): Promise<number> {
  try {
    if (args[0] === "kit") return await runKitCommand(args.slice(1), output, cwd);
    const parsed = parseArguments(args);
    if ("help" in parsed) {
      output.log(HELP);
      return 0;
    }

    const projectRoot = resolve(cwd, parsed.projectRoot ?? ".");
    const projectRootReal = await realpath(projectRoot);
    const configPath = resolve(projectRoot, parsed.config);
    const configText = await readFile(configPath, "utf8");
    const projectConfig: unknown = JSON.parse(configText);
    const project = await loadCompilerProject(projectConfig, projectRoot, projectRootReal);
    const registry = createMitosisCompiler();
    registry.register(bladeTarget);

    if (!registry.names().includes(parsed.target as CompilerTarget)) {
      throw new Error(`Unknown compiler target ${JSON.stringify(parsed.target)}. Registered targets: ${registry.names().join(", ")}`);
    }
    const target = parsed.target as CompilerTarget;
    const targetProject = target === "blade"
      ? {
        ...project,
        components: project.components.map((component) => ({ ...component, outputDirectory: "components" })),
      }
      : project;
    const validation = validateCompilerProject(targetProject);
    printDiagnostics(output, validation);
    if (validation.some((diagnostic) => diagnostic.severity === "error")) return 1;

    const result = await compileProject(targetProject, registry, { target, targetOptions: parsed.targetOptions });
    printDiagnostics(output, result.diagnostics);
    if (result.diagnostics.some((diagnostic) => diagnostic.severity === "error")) return 1;

    const manifests = Object.fromEntries(targetProject.components.map(({ manifest }) => [manifest.type, manifest]));
    const manifestRegistryFile = {
      kind: "registry" as const,
      path: target === "blade" ? "registry.json" : "manifests.json",
      contents: `${JSON.stringify(manifests, null, 2)}\n`,
    };
    const outputFiles = [...result.files, manifestRegistryFile];

    const outputArgument = parsed.outDir ?? `dist/designos/${target}`;
    const outputRoot = await prepareOutputRoot(projectRoot, outputArgument);
    const outputPaths = new Set<string>();
    for (const file of outputFiles) {
      const pathKey = file.path.toLowerCase();
      if (outputPaths.has(pathKey)) throw new Error(`Generated output path collision: ${file.path}`);
      outputPaths.add(pathKey);
    }
    for (const asset of result.assets) {
      const pathKey = asset.outputPath.toLowerCase();
      if (outputPaths.has(pathKey)) throw new Error(`Asset output collides with a generated file: ${asset.outputPath}`);
      outputPaths.add(pathKey);
    }
    for (const outputPath of outputPaths) {
      for (const otherPath of outputPaths) {
        if (outputPath !== otherPath && otherPath.startsWith(`${outputPath}/`)) {
          throw new Error(`Generated output path is both a file and a directory: ${outputPath}`);
        }
      }
    }

    const assetSources = new Map<string, string>();
    for (const asset of result.assets) {
      assetSources.set(asset.outputPath, await resolveProjectAsset(projectRoot, projectRootReal, asset.source));
    }
    for (const file of outputFiles) await writeArtifact(outputRoot, file.path, file.contents);
    for (const [outputPath, sourcePath] of assetSources) {
      let temporary = "";
      try {
        if (!isSafeRelativePath(outputPath)) throw new Error(`Unsafe asset output path: ${outputPath}`);
        const relativeParent = dirname(outputPath).split(sep).join("/");
        const parent = await ensureDirectoryWithoutSymlinks(outputRoot, relativeParent === "." ? "" : relativeParent);
        const destination = join(parent, outputPath.split("/").at(-1)!);
        try {
          const existing = await lstat(destination);
          if (existing.isSymbolicLink() || !existing.isFile()) throw new Error(`Asset output is not a regular file: ${outputPath}`);
        } catch (cause) {
          if ((cause as NodeJS.ErrnoException).code !== "ENOENT") throw cause;
        }
        temporary = `${destination}.designos-${randomUUID()}.tmp`;
        await copyFile(sourcePath, temporary);
        await rename(temporary, destination);
      } catch (cause) {
        if (temporary) await rm(temporary, { force: true });
        throw cause;
      }
    }

    output.log(`Compiled ${project.components.length} components for ${target}; wrote ${outputFiles.length} generated files and ${result.assets.length} assets to ${relative(projectRoot, outputRoot)}.`);
    return 0;
  } catch (cause) {
    output.error(cause instanceof Error ? cause.message : String(cause));
    return 1;
  }
}
