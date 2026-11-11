# DesignOS compiler core

DesignOS keeps its own target-neutral `ComponentIR` and adapts it to the Mitosis compiler IR before invoking the upstream Mitosis generators. This gives DesignOS stable contracts and diagnostics while reusing the full framework-specific generation pipeline instead of maintaining simplified template emitters.

## Registered targets (semantic support unverified)

The registry exposes all Mitosis public generators: `alpine`, `angular`, `builder`, `customElement`, `html`, `liquid`, `lit`, `marko`, `mitosis`, `preact`, `qwik`, `react`, `reactNative`, `rsc`, `solid`, `stencil`, `svelte`, `swift`, `taro`, `template`, `vue`, and the `webcomponent` alias. Angular compiler mode, style strategy, formatting, and other generator-specific settings can be passed through `targetOptions`.

Registration means that a target can be invoked; it does **not** mean semantic parity has been established. `mitosisTargetCapabilities` reports each target as `generation: "smoke-tested"`, `semanticParity: "unverified"`, `sourceMaps: "unverified"`, and `diagnostics: "partial"`. Every generated result includes `MITOSIS_TARGET_SEMANTICS_UNVERIFIED`; prop/state type-loss warnings remain for target/option combinations without verified type emission. The all-target test verifies nonempty, repeatable output and the relevant diagnostics, not general feature behavior. Do not treat target names or generated files as a tested feature-support matrix.

## Usage

```ts
import { compileComponent, createMitosisCompiler } from "@designos/compiler-core";

const output = await compileComponent(componentIR, createMitosisCompiler(), {
  target: "react",
  targetOptions: { typescript: true, prettier: false },
});

for (const file of output.files) {
  console.log(file.path, file.contents);
}
```

`componentIRToMitosis` is exported for integrations that need the intermediate representation. The adapter maps imports, prop defaults/types, state initializers/types, expressions, events, spreads, slots, conditionals, loops, fragments, and nested components into Mitosis-shaped data. For `targetOptions.typescript: true`, generated prop signatures are verified for Preact, Qwik, React, React Native, RSC, Solid, and Taro; state annotations are verified for Angular, Preact, React, React Native, RSC, and Taro. Other targets/options receive `MITOSIS_PROP_TYPE_NOT_PRESERVED` and/or `MITOSIS_STATE_TYPE_NOT_PRESERVED` where applicable. These are narrow emission checks, not proof that every target preserves other modeled behavior. See the [22-target semantic audit](../../docs/compiler-target-semantics-audit.md); the framework-neutral DesignOS model remains canonical.


## Project component source contract

`CompilerProject` is the source catalog for project compilation. It keeps the editor-facing `ComponentManifest` paired with a framework-neutral `ComponentIR`; compile-ready project entries intentionally do not accept framework runtime modules or arbitrary TSX. The project is separate from a page: a `PageDocument` remains neutral JSON and is supplied to the selected framework renderer alongside a generated component registry where the target has a verified registry emitter.

```ts
import type { CompilerProject } from "@designos/compiler-core";

export const project: CompilerProject = {
  schemaVersion: "1",
  components: [
    {
      manifest: { type: "hero", displayName: "Hero", fields: [] },
      implementation: { kind: "ir", component: heroIR },
      outputDirectory: "src/components",
      assets: [
        { source: "src/assets/hero-glow.png", outputPath: "src/assets/hero-glow.png" },
      ],
    },
  ],
};
```

Asset `source` paths are relative to the project root; optional `outputPath` paths are relative to a generated target directory and default to the source path. `outputDirectory` is also target-root-relative and defaults to `components`; preserve compatible relative paths when components import one another. `validateCompilerProject` rejects invalid identifiers, duplicate component names/types, unsafe paths and collisions. `compileProject(project, registry, options)` returns target-relative generated files, asset-copy descriptors, and diagnostics without touching the filesystem.

The `@designos/compiler-cli` package provides `designos compile --target react` to read `designos.project.json`, compile the project, and write components and declared assets into `dist/designos/<target>`. The CLI currently emits an import registry for React and Vue only; other targets receive generated artifacts but no `components.ts` until their runtime module contracts are verified. See [the CLI guide](../compiler-cli/README.md) for the config format and options. Target generation warnings remain in force; compiling successfully does not imply verified semantic parity.
