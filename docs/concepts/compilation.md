# Component compilation

**Status:** Conceptual overview, grounded in the current compiler packages. See the package references below for command and API details.

DesignOS compilation transforms component implementations for a selected target at build time. It is a component workflow: the compiler does not compile a `PageDocument` into a target page. Page data is authored separately and combined at runtime with compatible target components by a renderer; see [DesignOS Architecture](../architecture.md).

## Inputs

The compiler project describes component implementations, their manifests, and any declared styles or assets. Current project workflows include:

- A version-1 project with `implementation.kind: "ir"`, where the component implementation is `ComponentIR`.
- A version-2 file-based source project, where each entry points to a Mitosis-compatible `.lite.tsx` file and a JSON component manifest.

The compiler CLI reads `designos.project.json` and takes a target such as React or Vue as a command option. The project schema version is independent from the component-kit manifest version; the component-kit overview explains those separate files and version axes. A target must support the implementation input it is asked to compile. In particular, do not assume a source-project input is accepted by every target emitter.

## Outputs

A compiler API can return target-relative generated files, assets to copy, and diagnostics without writing to disk. The CLI performs the filesystem step, writing outputs under a target-specific directory in `dist` (by default `dist/designos/<target>`). Depending on the target and project, outputs can include generated component modules or templates, a target component registry when that target provides one, the neutral component-manifest map, and declared styles or assets.

Generated target code and registries are build artifacts. A host application loads and wires the implementation map that its renderer uses. The neutral manifest map describes components for tooling; it is separate from the target-specific module registry. Neither output is part of the `PageDocument` itself.

## Target paths

Most framework targets use the shared compiler pipeline and Mitosis generators. The Blade compiler is a distinct native PHP path: it transforms neutral `ComponentIR` into `.blade.php` templates. At runtime, a Laravel host renders the page data with `designos/renderer-blade`; the Blade compiler does not render `PageDocument` data.

Output behavior depends on the selected emitter and source input. A successful compilation means that output was generated; it does not promise that every target preserves every component behavior identically. Choose an integration to try and consult its focused package documentation for relevant details.

## Further reading

- [Components, Manifests, and Kits](components-and-kits.md)
- [Page Documents](page-documents.md)
- [Compiler CLI guide](../../packages/compiler-cli/README.md)
- [Compiler core guide](../../packages/compiler-core/README.md)
- [Blade compiler guide](../../packages/compiler-blade/README.md)
- [Component Kit Specification](../specifications/component-kits.md)
