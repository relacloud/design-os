import { describe, expect, it } from "vitest";
import type { CompilerProject } from "./index";
import { compileProject, createMitosisCompiler, parseMitosisSource, validateCompilerProject } from "./index";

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

  it("treats manifest defaults as authored-data defaults and diagnoses source contract drift", () => {
    const aligned: CompilerProject = {
      schemaVersion: "1",
      components: [{
        manifest: {
          type: "card",
          displayName: "Card",
          fields: [
            { name: "title", label: "Title", type: "text", required: true, defaultValue: "Manifest title" },
          ],
        },
        implementation: {
          kind: "ir",
          component: {
            version: "0.1",
            name: "Card",
            imports: [],
            props: [{ name: "title", type: "string", defaultValue: "Manifest title" }],
            state: [],
            root: { kind: "element", tag: "article" },
          },
        },
      }],
    };
    expect(validateCompilerProject(aligned)).toEqual([]);

    const drifted: CompilerProject = {
      ...aligned,
      components: [{
        ...aligned.components[0],
        manifest: {
          ...aligned.components[0].manifest,
          fields: [
            { name: "title", label: "Title", type: "text", required: true, defaultValue: "Editor title" },
            { name: "missing", label: "Missing", type: "text", required: true },
          ],
        },
        implementation: {
          kind: "ir",
          component: {
            version: "0.1",
            name: "Card",
            imports: [],
            props: [
              { name: "title", type: "string", defaultValue: "Runtime title" },
              { name: "internal", type: "string" },
            ],
            state: [],
            root: { kind: "element", tag: "article" },
          },
        },
      }],
    };
    const diagnostics = validateCompilerProject(drifted);
    expect(diagnostics.map((diagnostic) => diagnostic.code)).toEqual(expect.arrayContaining([
      "COMPILER_PROJECT_DEFAULT_MISMATCH",
      "COMPILER_PROJECT_REQUIRED_FIELD_NOT_IN_SOURCE",
      "COMPILER_PROJECT_SOURCE_PROP_NOT_IN_MANIFEST",
    ]));
    expect(diagnostics.find((diagnostic) => diagnostic.code === "COMPILER_PROJECT_DEFAULT_MISMATCH")?.severity).toBe("error");
  });

  it("reconciles native Mitosis prop metadata without narrowing the upstream component", () => {
    const implementation = parseMitosisSource(`interface Props { title?: string; internal?: string; } export default function Native({ title = "Runtime title", internal }: Props) { return <article>{title}{internal}</article>; }`);
    const diagnostics = validateCompilerProject({
      schemaVersion: "1",
      components: [{
        manifest: {
          type: "native-card",
          displayName: "Native Card",
          fields: [
            { name: "title", label: "Title", type: "text", defaultValue: "Editor title" },
            { name: "required", label: "Required", type: "text", required: true },
          ],
        },
        implementation: { kind: "mitosis", component: implementation },
      }],
    });
    expect(diagnostics.map((diagnostic) => diagnostic.code)).toEqual(expect.arrayContaining([
      "COMPILER_PROJECT_DEFAULT_MISMATCH",
      "COMPILER_PROJECT_REQUIRED_FIELD_NOT_IN_SOURCE",
      "COMPILER_PROJECT_SOURCE_PROP_NOT_IN_MANIFEST",
    ]));
    expect(implementation.meta.designosProps).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: "title", defaultValue: "Runtime title" }),
      expect.objectContaining({ name: "internal" }),
    ]));
  });

  it("does not flatten nested object props or report children backed by a slot", () => {
    const implementation = parseMitosisSource(`interface Props { buttons?: Array<{label?: string; href?: string; variant?: string}>; children?: unknown; } export default function Native(props: Props) { return <section><Slot /></section>; }`);
    const diagnostics = validateCompilerProject({
      schemaVersion: "1",
      components: [{
        manifest: {
          type: "native-hero",
          displayName: "Native Hero",
          fields: [{
            name: "buttons",
            label: "Buttons",
            type: "array",
            item: { name: "button", label: "Button", type: "object", fields: [] },
          }],
          capabilities: { canHaveChildren: true },
          slots: [{ name: "default", label: "Children", minChildren: 0 }],
        },
        implementation: { kind: "mitosis", component: implementation },
      }],
    });
    expect(implementation.meta.designosProps).toEqual([
      expect.objectContaining({ name: "buttons" }),
      expect.objectContaining({ name: "children" }),
    ]);
    expect(diagnostics).toEqual([]);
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
