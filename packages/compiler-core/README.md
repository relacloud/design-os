# DesignOS compiler core

DesignOS supports two component compilation inputs. The existing `ComponentIR` path adapts DesignOS's modeled neutral IR to Mitosis. The TSX source path parses with the pinned `@builder.io/mitosis` parser and passes the complete parsed Mitosis component to the same target emitters without reverse-mapping it through `ComponentIR` (which does not model all Mitosis hooks, context, refs, state, subcomponents or target blocks).

## Registered targets (semantic support unverified)

The registry exposes all Mitosis public generators: `alpine`, `angular`, `builder`, `customElement`, `html`, `liquid`, `lit`, `marko`, `mitosis`, `preact`, `qwik`, `react`, `reactNative`, `rsc`, `solid`, `stencil`, `svelte`, `swift`, `taro`, `template`, `vue`, and the `webcomponent` alias. Angular compiler mode, style strategy, formatting, and other generator-specific settings can be passed through `targetOptions`.

Registration means that a target can be invoked; it does **not** mean semantic parity has been established. `mitosisTargetCapabilities` reports each target as `generation: "smoke-tested"`, `semanticParity: "unverified"`, `sourceMaps: "unverified"`, and `diagnostics: "partial"`. Every generated result includes `MITOSIS_TARGET_SEMANTICS_UNVERIFIED`; prop/state type-loss warnings remain for target/option combinations without verified type emission. Targeted loss warnings also cover Liquid/Template source event bindings and Swift named-slot/outlet limitations. The all-target test verifies nonempty, repeatable output and selected diagnostics, not general feature behavior. Do not treat target names or generated files as a tested feature-support matrix.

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

`componentIRToMitosis` is exported for integrations that need the intermediate representation. The adapter maps imports, prop defaults/types, state initializers/types, expressions, events, spreads, slots, conditionals, loops, fragments, and nested components into Mitosis-shaped data. For `targetOptions.typescript: true`, generated prop signatures are verified for Preact, Qwik, React, React Native, RSC, Solid, and Taro; state annotations are verified for Angular, Preact, React, React Native, RSC, and Taro. Other targets/options receive `MITOSIS_PROP_TYPE_NOT_PRESERVED` and/or `MITOSIS_STATE_TYPE_NOT_PRESERVED` where applicable. These are narrow emission checks, not proof that every target preserves other modeled behavior. See the [rendering documentation](../../docs/concepts/rendering.md) for target-specific output boundaries; the framework-neutral DesignOS model remains canonical.


## Source-authored components

`parseMitosisSource` invokes Mitosis `parseJsx` in TypeScript mode with block-slot parsing enabled. It does not impose a narrower source allowlist than the pinned Mitosis parser. `generateMitosisSourceComponent` sends that native representation through a selected Mitosis target emitter. This preserves parsed features; it does not establish that all 22 target generators preserve every feature semantically. Known loss cases are diagnosed rather than excluded from source—for example, Liquid/Template event bindings and Swift named-slot/outlet composition. These are focused warnings, not a general capability guarantee.

```ts
import { generateMitosisSourceComponent, parseMitosisSource } from "@designos/compiler-core";

const mitosisComponent = parseMitosisSource(sourceText, {
  filePath: "src/components/Banner.lite.tsx",
  enableBlocksSlots: true,
});
const output = generateMitosisSourceComponent(mitosisComponent, "react", {
  typescript: true,
  prettier: false,
});
```

The source project's manifest remains the editor/catalog definition (stable page `type`, display name, fields, slots and capabilities). Mitosis source and its hooks, state, events, context, refs, styles and imports are build-time component implementation, not page data. A `PageDocument` remains framework-neutral JSON and is supplied to a framework renderer alongside a separately generated component registry.

The CLI accepts two project formats. Version `1` is the existing `CompilerProject` with `implementation.kind: "ir"`. Version `2` is file-based TSX: each component entry points to a `.lite.tsx` source and a JSON manifest, and can declare style and asset files. The CLI parses version-2 sources before compiling; it retains the version-1 API unchanged. Declared `styles` are copied and imported by the generated component entry module, while `assets` are copied without being bundled. See [the CLI guide](../compiler-cli/README.md) and the [component-kit specification](../../docs/specifications/component-kits.md).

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

For version-1 IR projects, `styles` and `assets` paths are relative to the project root; optional `outputPath` paths are relative to a generated target directory and default to the source path. Declared styles are imported relative to the generated component entry module. `outputDirectory` is also target-root-relative and defaults to `components`. `compileProject(project, registry, options)` returns target-relative generated files, asset-copy descriptors and diagnostics without touching the filesystem. Version-2 source projects are loaded by the CLI, which passes parsed Mitosis components to the project compiler through a distinct implementation variant.

The `@designos/compiler-cli` package provides `designos compile --target react` to read either project format and write components, the neutral `manifests.json` map and declared assets into `dist/designos/<target>`. The CLI currently emits an import registry for React and Vue only; other targets receive generated artifacts but no `components.ts` until their runtime module contracts are verified. Target generation warnings remain in force; compiling successfully does not imply verified semantic parity.
