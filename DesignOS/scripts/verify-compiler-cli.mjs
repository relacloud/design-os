#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, readdir, rm, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cli = path.join(root, "packages/compiler-cli/dist/cli.js");
const targetSource = await readFile(path.join(root, "packages/compiler-core/src/mitosis.ts"), "utf8");
const targetList = targetSource.match(/export const mitosisTargets = \[([\s\S]*?)\] as const;/)?.[1];
if (!targetList) throw new Error("Could not find canonical mitosisTargets registry in compiler-core.");
const targets = [...targetList.matchAll(/["']([^"']+)["']/g)].map((match) => match[1]);
if (targets.length !== 22) throw new Error(`Expected 22 registered targets, found ${targets.length}.`);

function run(command, args, { cwd = root, quiet = false, expectedStatus = 0 } = {}) {
  const result = spawnSync(command, args, { cwd, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`;
  if (result.error || result.status !== expectedStatus) {
    throw new Error([
      `Command failed (expected exit ${expectedStatus}, got ${result.status}): ${command} ${args.join(" ")}`,
      result.error?.message,
      output.trim(),
    ].filter(Boolean).join("\n"));
  }
  if (!quiet && output.trim()) process.stdout.write(output);
  return output;
}

async function listFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await listFiles(absolute));
    else if (entry.isFile()) files.push(absolute);
  }
  return files;
}

async function verifyRegistry(directory, expectedCount) {
  const registryPath = path.join(directory, "components.ts");
  const registry = await readFile(registryPath, "utf8");
  const imports = [...registry.matchAll(/from\s+["']\.\/([^"']+)["']/g)].map((match) => match[1]);
  if (imports.length !== expectedCount) {
    throw new Error(`${registryPath}: expected ${expectedCount} registry imports, found ${imports.length}.`);
  }
  for (const imported of imports) {
    const base = path.resolve(directory, imported);
    const candidates = [base, ...[".tsx", ".ts", ".jsx", ".js", ".vue"].map((ext) => `${base}${ext}`)];
    let found = false;
    for (const candidate of candidates) {
      try {
        if ((await stat(candidate)).isFile()) { found = true; break; }
      } catch { /* Try the next expected module extension. */ }
    }
    if (!found) throw new Error(`${registryPath}: generated component module not found for import ${imported}.`);
  }
}

const sharedProjectPath = path.join(root, "apps/shared-designos/designos.project.json");
const sharedProject = JSON.parse(await readFile(sharedProjectPath, "utf8"));
const sharedCount = sharedProject.components.length;
if (!sharedCount) throw new Error("Shared DesignOS project has no components to verify.");

console.log(`DesignOS compiler CLI verification: ${targets.length} registered targets; ${sharedCount} shared components.`);
console.log("1/4 Build and verify compiler CLI package");
run("pnpm", ["exec", "turbo", "run", "build", "--filter=@designos/compiler-cli..."], { quiet: true });
run("pnpm", ["--filter", "@designos/compiler-cli", "typecheck"], { quiet: true });
run("pnpm", ["--filter", "@designos/compiler-cli", "test"], { quiet: true });
const help = run(process.execPath, [cli, "--help"], { quiet: true });
if (!help.includes("designos compile --target")) throw new Error("CLI help did not include the compile command usage.");
run("pnpm", ["--filter", "react-example-app", "exec", "designos", "--help"], { quiet: true });
const missingTarget = run(process.execPath, [cli, "compile"], { quiet: true, expectedStatus: 1 });
if (!missingTarget.includes("Missing required --target option")) throw new Error("CLI did not report the missing target argument.");
const unknownCommand = run(process.execPath, [cli, "unknown-command"], { quiet: true, expectedStatus: 1 });
if (!unknownCommand.includes("Unknown command")) throw new Error("CLI did not reject an unknown command.");
const unknownTarget = run(process.execPath, [cli, "compile", "--target", "not-a-target", "--config", "../shared-designos/designos.project.json", "--project-root", "apps/react-example-app"], { quiet: true, expectedStatus: 1 });
if (!unknownTarget.includes("Unknown compiler target")) throw new Error("CLI did not reject an unregistered target.");
console.log("PASS: package build, typecheck, unit tests, help, pnpm bin, and invalid-argument handling.");

console.log("2/4 Compile the shared six-component project for every registered target");
const sharedAppRoot = path.join(root, "apps/react-example-app");
await mkdir(path.join(sharedAppRoot, "dist"), { recursive: true });
const tempRoot = await mkdtemp(path.join(sharedAppRoot, "dist", ".designos-cli-verify-"));
const targetFailures = [];
try {
  const tempRelative = path.relative(sharedAppRoot, tempRoot).split(path.sep).join("/");
  for (const target of targets) {
    try {
      const outputRelative = `${tempRelative}/${target}`;
      const output = run(process.execPath, [
        cli, "compile", "--target", target,
        "--config", "../shared-designos/designos.project.json",
        "--out-dir", outputRelative,
      ], { cwd: sharedAppRoot, quiet: true });
      const summary = output.match(new RegExp(`Compiled ${sharedCount} components for ${target}; wrote (\\d+) generated files and (\\d+) assets`));
      if (!summary) throw new Error(`CLI did not report a successful ${target} compile for all ${sharedCount} components.\n${output}`);
      const expectedFiles = Number(summary[1]) + Number(summary[2]);
      const generated = await listFiles(path.join(sharedAppRoot, outputRelative));
      if (generated.length !== expectedFiles || generated.length < sharedCount) {
        throw new Error(`${target}: CLI reported ${expectedFiles} outputs but ${generated.length} files exist; expected at least ${sharedCount} component outputs.`);
      }
      if (target === "react" || target === "vue") await verifyRegistry(path.join(sharedAppRoot, outputRelative), sharedCount);
      console.log(`PASS target ${target}: ${sharedCount} components, ${generated.length} output files.`);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      targetFailures.push(`${target}: ${detail}`);
      console.error(`FAIL target ${target}: ${detail.split("\n").slice(0, 7).join("\n")}`);
    }
  }
} finally {
  await rm(tempRoot, { recursive: true, force: true });
}
const targetSuccesses = targets.length - targetFailures.length;
console.log(`Target summary: ${targetSuccesses}/${targets.length} targets generated outputs for ${sharedCount} components; React/Vue registry imports checked.`);

console.log("3/4 Run each app's actual compile:designos command");
const apps = [
  { name: "openpage-designos", target: "react", count: 1 },
  { name: "play-editor", target: "react", count: 3 },
  { name: "puck-designos", target: "react", count: 1 },
  { name: "react-example-app", target: "react", count: sharedCount },
  { name: "vue-example-app", target: "vue", count: sharedCount },
];
const appFailures = [];
for (const app of apps) {
  try {
    const appRoot = path.join(root, "apps", app.name);
    run("pnpm", ["--filter", app.name, "run", "compile:designos"], { quiet: true });
    const outputDir = path.join(appRoot, "dist/designos", app.target);
    const componentDir = path.join(outputDir, "src/components");
    const generatedComponents = await listFiles(componentDir);
    if (generatedComponents.length !== app.count) {
      throw new Error(`${app.name}: expected ${app.count} generated component modules, found ${generatedComponents.length}.`);
    }
    await verifyRegistry(outputDir, app.count);
    console.log(`PASS app ${app.name}: ${app.count} component modules and registry imports.`);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    appFailures.push(`${app.name}: ${detail}`);
    console.error(`FAIL app ${app.name}: ${detail.split("\n").slice(0, 7).join("\n")}`);
  }
}

console.log("4/4 Summary");
console.log(`Results: ${targetSuccesses}/${targets.length} target compiles; ${apps.length - appFailures.length}/${apps.length} app compile commands; CLI checks passed.`);
console.log("Note: this verifies CLI/code-generation execution and output wiring, not semantic parity of generated code across targets.");
if (targetFailures.length || appFailures.length) {
  console.error(`FAIL: ${targetFailures.length + appFailures.length} compile check(s) failed.`);
  process.exitCode = 1;
} else {
  console.log("PASS: every registered target and app compile command completed.");
}
