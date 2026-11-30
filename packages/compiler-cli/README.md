# DesignOS compiler CLI

The package exposes the `designos` command for build-time compilation. It reads either a version-1 IR project or a version-2 file-based TSX project, invokes the registered compiler for one target, writes generated modules and the target registry when one is registered, emits a neutral `manifests.json` map, then copies declared component and project-level style/assets beneath a dedicated target directory in `dist`.

## Using a repository checkout

From the repository root, build the CLI and its transitive workspace dependencies. In this checkout, the package does not expose its own `designos` bin through `pnpm --filter @designos/compiler-cli exec`, so run the built entry point with Node:

```bash
pnpm exec turbo run build --filter=@designos/compiler-cli...
node packages/compiler-cli/dist/cli.js compile --target react --project-root docs/specifications/examples/component-kit --config designos.project.json
node packages/compiler-cli/dist/cli.js compile --target vue --project-root docs/specifications/examples/component-kit --config designos.project.json --out-dir dist/designos/vue
node packages/compiler-cli/dist/cli.js kit validate --root docs/specifications/examples/component-kit
```

Component-kit validation supports schema versions 1 and 2. Schema v2 also validates the referenced kit-owned design manifest, including its tokens and presets.

`designos kit validate` applies the root Draft 2020-12 kit schema before resolving manifest references, then checks package metadata agreement, SemVer and compatibility ranges, safe file and symlink resolution, normalized and unique output paths (including file/directory conflicts), kit inventory/compiler-project correspondence, component manifests, declared styles/assets and local imports, and editor catalog references. Compatibility-range mismatches for versions available to the validator are reported as warnings; the editor range is parsed but is not compared because this CLI does not resolve an editor version. Schema or semantic errors return a nonzero exit code. The command is read-only: it does not compile targets, write artifacts, publish packages, or claim target semantic parity. The `--root` option defaults to the current directory.

The command defaults to `designos.project.json` and `dist/designos/<target>`. `--out-dir` must be a dedicated subdirectory under the project’s `dist` directory. Existing generated files at matching paths are replaced; unrelated output files are left untouched. For version-1 projects, component `outputDirectory` values are relative to the target output root and default to `components`. For version-2 source projects, the default generated module directory follows the source file's relative directory, preserving relative imports. Declared asset `outputPath` values are relative to the target output root and default to their project-relative `source` path.

A minimal config has this shape. Project-level `styles` are copied into every target output and are intended for static global/component CSS that consumers manually copy with the generated artifacts:

```json
{
  "schemaVersion": "1",
  "styles": [
    { "source": "src/styles/designos.css", "outputPath": "styles/designos.css" }
  ],
  "components": [
    {
      "manifest": { "type": "hero", "displayName": "Hero", "fields": [] },
      "implementation": {
        "kind": "ir",
        "component": {
          "version": "0.1",
          "name": "Hero",
          "imports": [],
          "props": [],
          "state": [],
          "root": { "kind": "element", "tag": "section" }
        }
      },
      "outputDirectory": "src/components",
      "assets": [
        {
          "source": "src/assets/hero-glow.png",
          "outputPath": "src/assets/hero-glow.png"
        }
      ]
    }
  ]
}
```

Project compilation currently emits a verified `components.ts` default-import registry for React and Vue. Other registered targets emit their target component artifacts and assets but no `components.ts` until their runtime module contract is verified. The compiler reports target semantic warnings; registration and code generation do not establish semantic parity.

## Version-2 TSX source projects

Version `2` lets kit authors list TSX sources and JSON manifests instead of hand-authoring `ComponentIR` JSON. The compiler uses the repository-pinned Mitosis parser in TypeScript mode and retains its complete parsed component representation through target generation. DesignOS does not narrow away parser-supported Mitosis constructs such as state, events, lifecycle hooks, refs, context, subcomponents, slots, styles or target blocks. Target-specific capability gaps remain subject to diagnostics and the semantic audit.

Example `designos.project.json`:

```json
{
  "schemaVersion": "2",
  "components": [
    {
      "source": "src/components/Banner.lite.tsx",
      "exportName": "Banner",
      "manifest": "src/components/Banner.designos.json",
      "styles": [{ "source": "src/components/Banner.css" }],
      "assets": [{ "source": "src/assets/banner-mark.svg" }]
    }
  ]
}
```

The manifest path contains the DesignOS editor manifest (`type`, `displayName`, `fields`, `slots` and optional capabilities). The CLI emits these separately in `manifests.json`, keyed by stable component `type`; the target component registry remains a separate build-time module. TSX and Mitosis runtime behavior remain in the component source; neither is written into `PageDocument`. Paths are project-relative and the CLI rejects paths that escape the project root. Declared `styles` are copied and imported by the generated component entry module; `assets` are copied without automatic bundling or reference rewriting. Declare CSS under `styles` even when it is imported in source, because Mitosis does not necessarily retain stylesheet imports in generated targets. The consuming build environment remains responsible for installing third-party packages. From the repository root, compile the included source-project sample with `node packages/compiler-cli/dist/cli.js compile --target react --project-root packages/compiler-cli/examples/designos-source --config designos.project.json`. In a consuming project with the CLI installed as a dependency, run `pnpm exec designos compile --target react` from that project root. A complete source-project sample is in [`examples/designos-source`](./examples/designos-source/). React is the editor's initial preview target; this does not imply that all targets preserve all Mitosis semantics.

The React and Vue renderer examples use `apps/shared-designos/designos.project.json` to compile their framework-specific maps, and import the same `apps/shared-designos/openpage-page.json` neutral page document. Their app scripts run `compile:designos` before typecheck/build/dev. Generated compiler modules stay in `dist/designos/<target>`; Vite writes the deployable app bundle separately to `dist/site`. Current Mitosis React TSX output is marked `@ts-nocheck` because the bridge does not yet preserve all prop and inferred callback types; the CLI diagnostics remain visible and this must not be read as semantic parity or a substitute for the remaining target audits.

The editor app demos use the `PagePublisher` interface through a localStorage-backed adapter for demonstration only. Production SaaS integrations should inject their own adapter; the editor does not call the component compiler at publish time, and publishing a page JSON snapshot does not itself compile or deploy framework code.

For clean monorepo checkouts, use the built Node entry point shown above. In a consuming project with `@designos/compiler-cli` installed as a dependency, `pnpm exec designos` resolves the package's bin from that project. After the package is published, it can also be installed globally with `pnpm add --global @designos/compiler-cli`; its bin name is `designos`.
