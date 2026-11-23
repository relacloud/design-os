import { spawnSync } from "node:child_process";
import { cp, copyFile, mkdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(scriptDir, "../..");
const sourceApp = scriptDir;
const target = process.argv[2];

if (target !== "react" && target !== "vue") {
  console.error("Usage: node build-runtime-target.mjs <react|vue>");
  process.exit(2);
}

const compilerCli = resolve(repositoryRoot, "packages/compiler-cli/dist/cli.js");
if (!existsSync(compilerCli)) {
  const build = spawnSync("pnpm", ["exec", "turbo", "run", "build", "--filter=@designos/compiler-cli..."], {
    cwd: repositoryRoot,
    stdio: "inherit",
  });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

const compileArgs = [
  compilerCli,
  "compile",
  "--target",
  target,
  "--project-root",
  sourceApp,
  "--config",
  "designos.project.json",
];
const compile = spawnSync(process.execPath, compileArgs, { cwd: repositoryRoot, stdio: "inherit" });
if (compile.status !== 0) process.exit(compile.status ?? 1);

const exampleApp = resolve(repositoryRoot, `apps/${target}-example-app`);
const destination = resolve(exampleApp, `src/generated/openpage/${target}`);
const generated = resolve(sourceApp, `dist/designos/${target}`);
await rm(destination, { recursive: true, force: true });
await mkdir(dirname(destination), { recursive: true });
await cp(generated, destination, { recursive: true });
await copyFile(
  resolve(sourceApp, "src/openpage/multipage-site.json"),
  resolve(exampleApp, "src/generated/openpage/site.json"),
);
console.log(`Copied OpenPage ${target} components and multipage site data into ${exampleApp}.`);
