import { describe, expect, it } from "vitest";
import type { CompilerProject } from "./index";
import { compileProject, createMitosisCompiler, validateCompilerProject } from "./index";

const project: CompilerProject = {
  schemaVersion: "1",
  components: [
    {
      manifest: { type: "hero", displayName: "Hero", fields: [] },
      implementation: {
        kind: "ir",
        component: {
          version: "0.1",
          name: "Hero",
          imports: [],
          props: [],
          state: [],
          root: { kind: "element", tag: "section" },
        },
      },
      outputDirectory: "src/components",
      assets: [{ source: "src/assets/hero-glow.png", outputPath: "src/assets/hero-glow.png" }],
    },
  ],
};

describe("compiler project source contract", () => {
  it("associates an editor manifest, neutral IR implementation, output directory, and project-relative assets", () => {
    expect(project.schemaVersion).toBe("1");
    expect(project.components[0].manifest.type).toBe("hero");
    expect(project.components[0].implementation.kind).toBe("ir");
    expect(project.components[0].outputDirectory).toBe("src/components");
    expect(project.components[0].assets?.[0]).toEqual({
      source: "src/assets/hero-glow.png",
      outputPath: "src/assets/hero-glow.png",
    });
  });

  it("rejects duplicate page types and unsafe asset paths", () => {
    const invalid: CompilerProject = {
      ...project,
      components: [
        ...project.components,
        {
          ...project.components[0],
          assets: [{ source: "../../private.png", outputPath: "assets/private.png" }],
        },
      ],
    };
    const codes = validateCompilerProject(invalid).map((diagnostic) => diagnostic.code);
    expect(codes).toContain("COMPILER_PROJECT_DUPLICATE_COMPONENT_TYPE");
    expect(codes).toContain("COMPILER_PROJECT_DUPLICATE_COMPONENT_NAME");
    expect(codes).toContain("COMPILER_PROJECT_ASSET_SOURCE_PATH_INVALID");
  });

  it("compiles a project into source-relative React modules, a generated registry, and asset-copy instructions", async () => {
    const result = await compileProject(project, createMitosisCompiler(), {
      target: "react",
      targetOptions: { prettier: false },
    });
    expect(result.diagnostics.some((diagnostic) => diagnostic.severity === "error")).toBe(false);
    expect(result.files.some((file) => file.path === "src/components/Hero.tsx" && file.contents.includes("export default"))).toBe(true);
    const registry = result.files.find((file) => file.path === "components.ts");
    expect(registry?.contents).toContain('import DesignOSComponent0 from "./src/components/Hero";');
    expect(registry?.contents).toContain('"hero": DesignOSComponent0');
    expect(result.assets).toEqual([{ source: "src/assets/hero-glow.png", outputPath: "src/assets/hero-glow.png" }]);
  });

  it("uses Vue SFC imports in the Vue component registry", async () => {
    const result = await compileProject(project, createMitosisCompiler(), {
      target: "vue",
      targetOptions: { prettier: false },
    });
    expect(result.diagnostics.some((diagnostic) => diagnostic.severity === "error")).toBe(false);
    expect(result.files.some((file) => file.path === "src/components/Hero.vue")).toBe(true);
    const registry = result.files.find((file) => file.path === "components.ts");
    expect(registry?.contents).toContain('import DesignOSComponent0 from "./src/components/Hero.vue";');
  });
});
