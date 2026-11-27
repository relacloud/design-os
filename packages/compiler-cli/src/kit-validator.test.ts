import {
  cp,
  mkdtemp,
  readFile,
  rm,
  stat,
  symlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { validateComponentKit } from "./kit-validator";
import { runCli } from "./run";

const fixturePath = fileURLToPath(
  new URL(
    "../../../docs/specifications/examples/component-kit/",
    import.meta.url,
  ),
);
const v2FixturePath = fileURLToPath(
  new URL(
    "../../../docs/specifications/examples/component-kit-v2/",
    import.meta.url,
  ),
);
const temporaryRoots: string[] = [];

async function copyKitFixture(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "designos-kit-validator-"));
  temporaryRoots.push(root);
  await cp(fixturePath, root, { recursive: true });
  return root;
}

async function copyKitV2Fixture(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "designos-kit-v2-validator-"));
  temporaryRoots.push(root);
  await cp(v2FixturePath, root, { recursive: true });
  return root;
}

async function readJson(path: string): Promise<Record<string, any>> {
  return JSON.parse(await readFile(path, "utf8")) as Record<string, any>;
}

async function writeJson(path: string, value: unknown): Promise<void> {
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`);
}

afterEach(async () => {
  await Promise.all(
    temporaryRoots
      .splice(0)
      .map((root) => rm(root, { recursive: true, force: true })),
  );
});

describe("component-kit validator", () => {
  it("validates the repository example without compiling or writing artifacts", async () => {
    const root = await copyKitFixture();
    const result = await validateComponentKit(root);

    expect(result.valid).toBe(true);
    expect(
      result.diagnostics.filter(
        (diagnostic) => diagnostic.severity === "error",
      ),
    ).toEqual([]);
    expect(
      result.diagnostics.some(
        (diagnostic) => diagnostic.code === "KIT_COMPATIBILITY_MISMATCH",
      ),
    ).toBe(false);
    await expect(stat(join(root, "dist"))).rejects.toMatchObject({
      code: "ENOENT",
    });

    const messages: string[] = [];
    const errors: string[] = [];
    const exitCode = await runCli(
      ["kit", "validate"],
      {
        log: (message) => messages.push(message),
        error: (message) => errors.push(message),
      },
      root,
    );
    expect(exitCode).toBe(0);
    expect(errors).toEqual([]);
    expect(messages.join("\n")).toContain(
      "No target compilation or output generation was run.",
    );
  });

  it("validates the v2 kit and its referenced design manifest", async () => {
    const root = await copyKitV2Fixture();
    const result = await validateComponentKit(root);

    expect(result.valid).toBe(true);
    expect(
      result.diagnostics.filter(
        (diagnostic) => diagnostic.severity === "error",
      ),
    ).toEqual([]);
  });

  it("warns when a declared compatibility range excludes the current core version", async () => {
    const root = await copyKitFixture();
    const manifestPath = join(root, "designos.kit.json");
    const manifest = await readJson(manifestPath);
    manifest.designos.core = "^99.0.0";
    await writeJson(manifestPath, manifest);

    const result = await validateComponentKit(root);
    expect(result.valid).toBe(true);
    expect(
      result.diagnostics.some(
        (diagnostic) =>
          diagnostic.code === "KIT_COMPATIBILITY_MISMATCH" &&
          diagnostic.path === "designos.core",
      ),
    ).toBe(true);
  });

  it("rejects unsupported kit schema versions before resolving references", async () => {
    const root = await copyKitV2Fixture();
    const manifestPath = join(root, "designos.kit.json");
    const manifest = await readJson(manifestPath);
    manifest.schemaVersion = "3";
    await writeJson(manifestPath, manifest);

    const result = await validateComponentKit(root);
    expect(result.valid).toBe(false);
    expect(result.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "KIT_SCHEMA_VERSION_UNSUPPORTED",
    );
  });

  it("rejects design manifest paths that are not package-relative", async () => {
    const root = await copyKitV2Fixture();
    const manifestPath = join(root, "designos.kit.json");
    const manifest = await readJson(manifestPath);
    manifest.design.manifest = "../outside/designos.design.json";
    await writeJson(manifestPath, manifest);

    const result = await validateComponentKit(root);
    expect(result.valid).toBe(false);
    expect(result.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "KIT_MANIFEST_SCHEMA_INVALID",
    );
  });

  it("reports a missing referenced design manifest", async () => {
    const root = await copyKitV2Fixture();
    const manifestPath = join(root, "designos.kit.json");
    const manifest = await readJson(manifestPath);
    manifest.design.manifest = "missing.design.json";
    await writeJson(manifestPath, manifest);

    const result = await validateComponentKit(root);
    expect(result.valid).toBe(false);
    expect(result.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "KIT_FILE_NOT_FOUND",
    );
  });

  it("rejects incomplete, unknown, and token-incompatible preset values", async () => {
    const root = await copyKitV2Fixture();
    const designPath = join(root, "designos.design.json");
    const design = await readJson(designPath);
    delete design.presets[0].values.radius;
    design.presets[0].values.bg0 = "url(javascript:alert(1))";
    design.presets[0].values.unknownToken = "unexpected";
    await writeJson(designPath, design);

    const result = await validateComponentKit(root);
    const codes = result.diagnostics.map((diagnostic) => diagnostic.code);
    expect(result.valid).toBe(false);
    expect(codes).toContain("KIT_DESIGN_PRESET_VALUE_MISSING");
    expect(codes).toContain("KIT_DESIGN_PRESET_VALUE_UNKNOWN");
    expect(codes).toContain("KIT_DESIGN_PRESET_VALUE_INVALID");
  });

  it("rejects duplicate design token and preset identifiers", async () => {
    const root = await copyKitV2Fixture();
    const designPath = join(root, "designos.design.json");
    const design = await readJson(designPath);
    design.tokens[1].id = design.tokens[0].id;
    design.presets.push({ ...design.presets[0] });
    await writeJson(designPath, design);

    const result = await validateComponentKit(root);
    const codes = result.diagnostics.map((diagnostic) => diagnostic.code);
    expect(result.valid).toBe(false);
    expect(codes).toContain("KIT_DESIGN_TOKEN_ID_DUPLICATE");
    expect(codes).toContain("KIT_DESIGN_PRESET_ID_DUPLICATE");
  });

  it("enforces numeric token ranges and step increments", async () => {
    const root = await copyKitV2Fixture();
    const designPath = join(root, "designos.design.json");
    const design = await readJson(designPath);
    const radius = design.tokens.find((token: any) => token.id === "radius");
    radius.step = 2;
    design.presets[0].values.radius = 7;
    await writeJson(designPath, design);

    const result = await validateComponentKit(root);
    expect(result.valid).toBe(false);
    expect(result.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "KIT_DESIGN_PRESET_VALUE_INVALID",
    );

    radius.min = 10;
    radius.max = 5;
    await writeJson(designPath, design);
    const invalidRange = await validateComponentKit(root);
    expect(invalidRange.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "KIT_DESIGN_NUMBER_RANGE_INVALID",
    );
  });

  it("applies the JSON Schema before resolving manifest references", async () => {
    const root = await copyKitFixture();
    const manifestPath = join(root, "designos.kit.json");
    const manifest = await readJson(manifestPath);
    manifest.compilerProject = "../outside/designos.project.json";
    await writeJson(manifestPath, manifest);

    const result = await validateComponentKit(root);
    expect(result.valid).toBe(false);
    expect(result.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "KIT_MANIFEST_SCHEMA_INVALID",
    );
    expect(
      result.diagnostics.some(
        (diagnostic) => diagnostic.code === "KIT_FILE_NOT_FOUND",
      ),
    ).toBe(false);
  });

  it("rejects a root kit manifest symlink that escapes the package", async () => {
    const root = await copyKitFixture();
    const externalRoot = await mkdtemp(join(tmpdir(), "designos-kit-outside-"));
    temporaryRoots.push(externalRoot);
    const outsideManifest = join(externalRoot, "designos.kit.json");
    await writeFile(
      outsideManifest,
      await readFile(join(root, "designos.kit.json"), "utf8"),
    );
    await rm(join(root, "designos.kit.json"));
    await symlink(outsideManifest, join(root, "designos.kit.json"));

    const result = await validateComponentKit(root);
    expect(result.valid).toBe(false);
    expect(result.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "KIT_PATH_SYMLINK_ESCAPE",
    );
    expect(
      result.diagnostics.some(
        (diagnostic) => diagnostic.code === "KIT_MANIFEST_SCHEMA_INVALID",
      ),
    ).toBe(false);
  });

  it("rejects a root package.json symlink that escapes the package", async () => {
    const root = await copyKitFixture();
    const externalRoot = await mkdtemp(join(tmpdir(), "designos-kit-outside-"));
    temporaryRoots.push(externalRoot);
    const outsidePackage = join(externalRoot, "package.json");
    await writeFile(
      outsidePackage,
      await readFile(join(root, "package.json"), "utf8"),
    );
    await rm(join(root, "package.json"));
    await symlink(outsidePackage, join(root, "package.json"));

    const result = await validateComponentKit(root);
    expect(result.valid).toBe(false);
    expect(result.diagnostics.map((diagnostic) => diagnostic.code)).toContain(
      "KIT_PATH_SYMLINK_ESCAPE",
    );
  });

  it("rejects malformed compatibility ranges during semantic validation", async () => {
    const root = await copyKitFixture();
    const manifestPath = join(root, "designos.kit.json");
    const manifest = await readJson(manifestPath);
    manifest.designos.kit = "not-a-range";
    await writeJson(manifestPath, manifest);

    const result = await validateComponentKit(root);
    expect(result.valid).toBe(false);
    expect(
      result.diagnostics.some(
        (diagnostic) => diagnostic.code === "KIT_COMPATIBILITY_RANGE_INVALID",
      ),
    ).toBe(true);
  });

  it("rejects whitespace-only compatibility ranges", async () => {
    const root = await copyKitFixture();
    const manifestPath = join(root, "designos.kit.json");
    const manifest = await readJson(manifestPath);
    manifest.designos.kit = "   ";
    await writeJson(manifestPath, manifest);

    const result = await validateComponentKit(root);
    expect(result.valid).toBe(false);
    expect(
      result.diagnostics.some(
        (diagnostic) => diagnostic.code === "KIT_COMPATIBILITY_RANGE_INVALID",
      ),
    ).toBe(true);
  });

  it("requires exact package name and version agreement", async () => {
    const root = await copyKitFixture();
    const packagePath = join(root, "package.json");
    const packageJson = await readJson(packagePath);
    packageJson.name = "@acme/other-kit";
    await writeJson(packagePath, packageJson);

    const result = await validateComponentKit(root);
    expect(result.valid).toBe(false);
    expect(
      result.diagnostics.some(
        (diagnostic) => diagnostic.code === "KIT_PACKAGE_NAME_MISMATCH",
      ),
    ).toBe(true);
  });

  it("rejects source references whose real path escapes through a symlink", async () => {
    const root = await copyKitFixture();
    const externalRoot = await mkdtemp(join(tmpdir(), "designos-kit-outside-"));
    temporaryRoots.push(externalRoot);
    const outsideSource = join(externalRoot, "Hero.lite.tsx");
    await writeFile(
      outsideSource,
      "export default function Hero() { return <div />; }\n",
    );
    await symlink(outsideSource, join(root, "src/components/Escaped.lite.tsx"));

    const manifestPath = join(root, "designos.kit.json");
    const manifest = await readJson(manifestPath);
    manifest.components[0].source = "src/components/Escaped.lite.tsx";
    await writeJson(manifestPath, manifest);
    const projectPath = join(root, "designos.project.json");
    const project = await readJson(projectPath);
    project.components[0].source = "src/components/Escaped.lite.tsx";
    await writeJson(projectPath, project);

    const result = await validateComponentKit(root);
    expect(result.valid).toBe(false);
    expect(
      result.diagnostics.some(
        (diagnostic) => diagnostic.code === "KIT_PATH_SYMLINK_ESCAPE",
      ),
    ).toBe(true);
  });

  it("requires root inventory mappings to match compiler-project paths", async () => {
    const root = await copyKitFixture();
    await writeFile(
      join(root, "src/components/Alternate.lite.tsx"),
      "export default function Alternate() { return <div />; }\n",
    );
    const manifestPath = join(root, "designos.kit.json");
    const manifest = await readJson(manifestPath);
    manifest.components[0].source = "src/components/Alternate.lite.tsx";
    await writeJson(manifestPath, manifest);

    const result = await validateComponentKit(root);
    expect(result.valid).toBe(false);
    expect(
      result.diagnostics.some(
        (diagnostic) => diagnostic.code === "KIT_COMPONENT_SOURCE_MISMATCH",
      ),
    ).toBe(true);
  });

  it("requires source files to use the compiler's .lite.tsx contract", async () => {
    const root = await copyKitFixture();
    const source = await readFile(
      join(root, "src/components/Hero.lite.tsx"),
      "utf8",
    );
    await writeFile(join(root, "src/components/Hero.tsx"), source);
    const manifestPath = join(root, "designos.kit.json");
    const manifest = await readJson(manifestPath);
    manifest.components[0].source = "src/components/Hero.tsx";
    await writeJson(manifestPath, manifest);
    const projectPath = join(root, "designos.project.json");
    const project = await readJson(projectPath);
    project.components[0].source = "src/components/Hero.tsx";
    await writeJson(projectPath, project);

    const result = await validateComponentKit(root);
    expect(result.valid).toBe(false);
    expect(
      result.diagnostics.some(
        (diagnostic) =>
          diagnostic.code === "KIT_COMPONENT_SOURCE_EXTENSION_INVALID",
      ),
    ).toBe(true);
  });

  it("requires imported stylesheets to be declared in the compiler project", async () => {
    const root = await copyKitFixture();
    const sourcePath = join(root, "src/components/Hero.lite.tsx");
    const source = await readFile(sourcePath, "utf8");
    await writeFile(sourcePath, `import "./Hero.css";\n${source}`);
    await writeFile(join(root, "src/components/Hero.css"), ".hero {}\n");

    const result = await validateComponentKit(root);
    expect(result.valid).toBe(false);
    expect(
      result.diagnostics.some(
        (diagnostic) => diagnostic.code === "KIT_LOCAL_STYLE_UNDECLARED",
      ),
    ).toBe(true);

    const projectPath = join(root, "designos.project.json");
    const project = await readJson(projectPath);
    project.components[0].styles = [{ source: "src/components/Hero.css" }];
    await writeJson(projectPath, project);
    const declaredResult = await validateComponentKit(root);
    expect(declaredResult.valid).toBe(true);
  });

  it("rejects duplicate output paths even when declarations reuse the same source", async () => {
    const root = await copyKitFixture();
    await writeFile(join(root, "src/components/Hero.css"), ".hero {}\n");
    const projectPath = join(root, "designos.project.json");
    const project = await readJson(projectPath);
    project.styles = [
      { source: "src/components/Hero.css", outputPath: "shared/hero.css" },
    ];
    project.components[0].styles = [
      { source: "src/components/Hero.css", outputPath: "shared/hero.css" },
    ];
    await writeJson(projectPath, project);

    const result = await validateComponentKit(root);
    expect(result.valid).toBe(false);
    expect(
      result.diagnostics.some(
        (diagnostic) => diagnostic.code === "KIT_OUTPUT_PATH_DUPLICATE",
      ),
    ).toBe(true);
  });

  it("rejects output paths that collide as files and directories", async () => {
    const root = await copyKitFixture();
    await writeFile(join(root, "src/components/Hero.css"), ".hero {}\n");
    const projectPath = join(root, "designos.project.json");
    const project = await readJson(projectPath);
    project.styles = [
      { source: "src/components/Hero.css", outputPath: "shared" },
    ];
    project.components[0].styles = [
      { source: "src/components/Hero.css", outputPath: "shared/hero.css" },
    ];
    await writeJson(projectPath, project);

    const result = await validateComponentKit(root);
    expect(result.valid).toBe(false);
    expect(
      result.diagnostics.some(
        (diagnostic) =>
          diagnostic.code === "KIT_OUTPUT_PATH_FILE_DIRECTORY_CONFLICT",
      ),
    ).toBe(true);
  });

  it("validates editor catalog manifest identity, not just file existence", async () => {
    const root = await copyKitFixture();
    const alternateManifestPath = join(
      root,
      "src/components/Alternate.designos.json",
    );
    await writeFile(
      alternateManifestPath,
      await readFile(join(root, "src/components/Hero.designos.json"), "utf8"),
    );
    const catalogPath = join(root, "editor/catalog.json");
    const catalog = await readJson(catalogPath);
    catalog.components[0].manifest =
      "../src/components/Alternate.designos.json";
    await writeJson(catalogPath, catalog);

    const result = await validateComponentKit(root);
    expect(result.valid).toBe(false);
    expect(
      result.diagnostics.some(
        (diagnostic) =>
          diagnostic.code === "KIT_EDITOR_CATALOG_MANIFEST_MISMATCH",
      ),
    ).toBe(true);
  });
});
