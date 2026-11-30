# Components, manifests, and kits

**Status:** Conceptual overview. The [Component Kit Specification](../specifications/component-kits.md) is the detailed contract for kit packages and their versioned manifests.

A reusable DesignOS component involves three related but distinct things: its stable identity, its editor-facing manifest, and its implementation. A component kit groups these materials and declared resources into a versioned package. The kit does not turn page data into target code; a consumer chooses how to use its metadata, sources, and optional editor integrations.

## Component identity and manifest

A component manifest describes how a component is identified and presented to authoring tools. The current core `ComponentManifest` includes:

- `type`: the stable identifier used by a `PageNode` and component registry.
- `displayName` and optional `category`: human-facing catalog information.
- `fields`: editor-facing definitions for component properties.
- Optional `slots` and `capabilities`: composition regions and editing behavior such as whether generic children are allowed.

Field labels and display names help people work with components; the `type` is the identity that page data uses. A component registry indexes manifests by `type`, and registry-aware validation uses them to check component properties and slot composition. See the [Page Documents reference](page-documents.md) for the separate page-data contract.

## Manifest and implementation are separate

The manifest does not implement the component. The implementation contains the component structure and behavior. Current DesignOS compiler paths include the existing `ComponentIR` API and compiler project sources using Mitosis-compatible `.lite.tsx` files. A compiler transforms implementation inputs for a selected target; generated target modules are outputs, not replacements for the stable component identity or its manifest.

For editor preview, the React editor receives the manifest registry and a separate map of React components from its host. A manifest describes the editor-facing contract; it is not itself a renderable React component. The host can use compatible generated output or another appropriate preview implementation.

Manifest defaults and implementation defaults also have different jobs: manifest defaults populate newly authored page data, while source defaults can remain runtime fallbacks. Keep them aligned; the compiler checks their contract where both are declared.

## What a component kit contains

A component kit is a versioned package that groups canonical component sources, component manifests, declared resources, and optional editor adapters. Three files in the current kit workflow serve different roles:

1. **Component manifest** — metadata for one component, including its stable `type`.
2. **Kit manifest** (`designos.kit.json`) — identifies and inventories the package, mapping component types to source and manifest files and pointing to the compiler project.
3. **Compiler project** (`designos.project.json`) — the input that the compiler CLI currently reads to compile component implementations and declared resources for a selected target. The CLI does not compile the root kit manifest directly.

These are separate contracts with independent version fields. Kit schema version 2 is current for new kits; version 1 remains supported for existing kits. Version 2 kits also include a separate design manifest for kit-owned tokens and presets. That manifest describes design options; saved page data and host-owned design values remain separate.

The package contract lets a consumer choose what it needs: use component manifests in an authoring catalog, compile the kit’s project for a target, integrate optional editor adapters, or combine those paths. Application routing, durable page persistence, authentication, publishing, and deployment remain the host’s responsibility.

## Further reading

- [Component Kit Specification](../specifications/component-kits.md)
- [Version 1 example kit and compiler project](../specifications/examples/component-kit/designos.kit.json)
- [Version 2 example kit and design manifest](../specifications/examples/component-kit-v2/designos.kit.json)
- [DesignOS Architecture](../architecture.md)
