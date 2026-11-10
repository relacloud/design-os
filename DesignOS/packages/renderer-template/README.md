# @designos/renderer-template

A deterministic **artifact** renderer for DesignOS `PageDocument`. This package has no compiler or external template-engine dependency.

## API

```ts
import { createRenderer, serializeTemplateArtifact } from "@designos/renderer-template";

const artifact = createRenderer()(pageDocument);
const json = serializeTemplateArtifact(pageDocument);
```

`renderTemplateArtifact` returns a `TemplateArtifact` with the following versioned top-level shape:

```json
{
  "format": "designos-template-artifact",
  "formatVersion": 1,
  "document": { "version": "1.1.0", "meta": {} },
  "root": {
    "id": "root", "type": "Page", "props": {}, "children": [], "slots": {}
  }
}
```

Every node retains its `id`, component `type`, props, default `children`, and named `slots`. The renderer delegates traversal and registry-based legacy children-to-single-slot projection to `@designos/renderer-core`; it does not mutate authored documents. Slot contents remain named collections and are not flattened into child arrays. Props and document metadata preserve JSON-like values; nested strings and object keys are escaped for markup-sensitive characters, and object keys in these maps are serialized in sorted order. `serializeTemplateArtifact` emits compact JSON.

## Host integration and compatibility

The output is a DesignOS-owned interchange artifact, **not** an implementation of an external template language. No ecosystem template runtime/schema was specified, so this package does not invent component tags, binding syntax, slot directives, or claim compatibility with a particular engine. A host can consume the explicit tree and map component `type` values to its own runtime/templates. Unknown component names are retained as strings in the artifact rather than rejected or silently replaced; the host decides missing-component behavior at consumption time. If an external format is selected later, add a separate, tested adapter for its documented schema.

There is no runtime component registry at this artifact layer: runtime component mapping, default rendering, and missing-component fallback belong to a host runtime integration. No compiler packages are imported.
