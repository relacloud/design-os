# DesignOS compiler CLI

The package exposes the `designos` command for build-time compilation. It reads a JSON `CompilerProject`, invokes the registered compiler for one target, writes generated modules and the target registry when one is registered, then copies declared assets beneath a dedicated target directory in `dist`.

```bash
pnpm exec designos compile --target react
pnpm exec designos compile --target vue --config designos.project.json --out-dir dist/designos/vue
```

The command defaults to `designos.project.json` and `dist/designos/<target>`. `--out-dir` must be a dedicated subdirectory under the project’s `dist` directory. Existing generated files at matching paths are replaced; unrelated output files are left untouched. Component `outputDirectory` values are relative to the target output root and default to `components`; declared asset `outputPath` values are also relative to that root and default to their project-relative `source` path.

A minimal config has this shape:

```json
{
  "schemaVersion": "1",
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
        { "source": "src/assets/hero-glow.png", "outputPath": "src/assets/hero-glow.png" }
      ]
    }
  ]
}
```

Project compilation currently emits a verified `components.ts` default-import registry for React and Vue. Other registered targets emit their target component artifacts and assets but no `components.ts` until their runtime module contract is verified. The compiler reports target semantic warnings; registration and code generation do not establish semantic parity.

The React and Vue renderer examples use `apps/shared-designos/designos.project.json` to compile their framework-specific maps, and import the same `apps/shared-designos/openpage-page.json` neutral page document. Their app scripts run `compile:designos` before typecheck/build/dev. Generated compiler modules stay in `dist/designos/<target>`; Vite writes the deployable app bundle separately to `dist/site`. Current Mitosis React TSX output is marked `@ts-nocheck` because the bridge does not yet preserve all prop and inferred callback types; the CLI diagnostics remain visible and this must not be read as semantic parity or a substitute for the remaining target audits.

The editor app demos use the `PagePublisher` interface through a localStorage-backed adapter for demonstration only. Production SaaS integrations should inject their own adapter; the editor does not call the component compiler at publish time, and publishing a page JSON snapshot does not itself compile or deploy framework code.

For local workspace use from a clean checkout, build the CLI and its transitive workspace dependencies with `pnpm exec turbo run build --filter=@designos/compiler-cli...`. Then run `pnpm --filter @designos/compiler-cli exec designos compile --target react` (or invoke the app-level `compile:designos` scripts). After the package is published, install it globally with `pnpm add --global @designos/compiler-cli`; its bin name is `designos`.
