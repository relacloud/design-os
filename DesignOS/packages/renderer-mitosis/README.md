# @designos/renderer-mitosis

This package implements the DesignOS `mitosis` **artifact** target. It has no compiler or framework dependency; it consumes the canonical `PageDocument` through `@designos/renderer-core`.

## API

- `renderMitosisArtifact(document, options?)` returns a structured artifact.
- `serializeMitosisArtifact(document, options?)` returns deterministic, pretty-printed JSON.
- `createRenderer(adapter, options?)` remains available for a host-owned representation.

The envelope is versioned as `{ format: "designos-mitosis-artifact", formatVersion: 1, document, root }`. Each node is `{ name, id, props, children, slots }`. `children` is the default composition; `slots` maps named composition regions to node arrays. Component names come from `PageNode.type`. Props and document metadata are recursively key-sorted for stable output; unsupported JavaScript values are omitted (or represented as `null` in arrays), non-finite numbers become `null`, bigint becomes a decimal string, and cycles become the string `"[Circular]"`. Prototype-sensitive object keys are dropped. Strings remain data and are escaped by JSON serialization; this is not HTML sanitization for a later host renderer.

Traversal and legacy single-slot projection are delegated to renderer-core. In particular, when a registry declares exactly one slot and the component cannot also have default children, legacy `children` are projected into that slot according to renderer-core rules. The source document is not mutated.

## Compatibility boundary

The Mitosis ecosystem's external serialized component schema is not specified by this package's available contracts, so this is a **DesignOS-owned interchange artifact**, not a claim of compatibility with Mitosis compiler JSON, generated code, or a Mitosis runtime. Consumers needing those formats should explicitly adapt this versioned tree to the exact compiler/runtime version they use. The artifact preserves component identity, props, hierarchy, and named slots but does not resolve component implementations, execute expressions, or render UI. Missing-component behavior therefore belongs to the downstream host/compiler adapter; this package does not silently invent a placeholder or runtime policy.
