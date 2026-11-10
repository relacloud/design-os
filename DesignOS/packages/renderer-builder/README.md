# @designos/renderer-builder

`rendererTarget` identifies the Mitosis compiler target paired with this renderer package (`builder`, artifact kind). This package has no compiler or UI-framework dependency.

## DesignOS Builder artifact

`renderBuilderArtifact(pageDocument, options?)` returns this package's deterministic, versioned JSON-compatible envelope:

```json
{
  "format": "designos-builder-artifact",
  "formatVersion": 1,
  "page": {
    "version": "1",
    "meta": {},
    "root": {
      "id": "node-id",
      "component": "ComponentName",
      "props": {},
      "children": [],
      "slots": { "header": [] }
    }
  }
}
```

Every node retains its stable id, component type, props, default children, and named-slot child arrays. Unknown component names are retained as names; this format does not resolve or execute components. `serializeBuilderArtifact` emits pretty-printed JSON with recursively sorted object keys. JSON string escaping is provided by `JSON.stringify`; strings are data, not markup. The serializer rejects cycles, undefined values, functions/symbols, and non-finite numbers rather than silently dropping or rewriting them.

Traversal and composition are delegated to `@designos/renderer-core`. Its manifest-aware legacy `children` to sole named-slot projection is authoritative; this package does not alter the input document or independently reinterpret slot rules. Pass a `ComponentRegistryContract` via `options.registry` when that compatibility projection is needed.

## Compatibility boundary

The repository does not specify Builder.io's native content schema, runtime, component-registration protocol, or a versioned external interchange format. Therefore this artifact is explicitly a **DesignOS-owned Builder-oriented artifact**, not a claim of Builder.io JSON compatibility. Integrations can consume the artifact or provide their own adapter via `createRenderer(adapter, options)`; actual external-format conversion and runtime component mapping remain host responsibilities. This artifact contains no component defaults from manifests: defaults are represented only when authored in the PageDocument (renderer-core's traversal does not inject manifest `defaultChildren`).
