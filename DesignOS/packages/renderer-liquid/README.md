# @designos/renderer-liquid

The `liquid` compiler target is an **artifact** target. This package emits a deterministic, DesignOS-owned JSON representation of a `PageDocument`; it does not emit Shopify Liquid template source and does not claim compatibility with Shopify, Jekyll, or another Liquid host. The ecosystem target name alone does not specify a canonical external artifact schema, so no external schema is inferred here.

## API

```ts
import { createLiquidArtifact, serializeLiquidArtifact } from "@designos/renderer-liquid";

const artifact = createLiquidArtifact(pageDocument, { registry });
const json = serializeLiquidArtifact(pageDocument, { registry });
```

The artifact envelope is `{ format: "designos-liquid-artifact", version: 1, page, root }`. Each node contains its authored `id`, `type`, `props`, default `children`, and a `slots` object whose keys are slot names and whose values are ordered child-node arrays. Props and page metadata are recursively key-sorted; node/slot order follows the document. Serialization uses JSON quoting and escapes `<`, `>`, `&`, U+2028 and U+2029 to make output safer to embed in HTML contexts. Cyclic JavaScript values are rejected. Input is not mutated.

Traversal is delegated to `@designos/renderer-core`, which remains authoritative for named slots and registry-driven legacy projection of children into a component's sole named slot. Pass `registry` when that manifest information is needed. Missing component types remain represented by their authored `type`; this artifact format does not resolve components or invent fallback markup. `createRenderer(adapter)` remains available for host-owned artifact integrations.

This package intentionally has no compiler or Liquid runtime dependency. The emitted JSON is a stable target-specific interchange artifact, not executable template/runtime output. Consumers must define how component types map to Liquid snippets and how props/slots are interpreted. Non-JSON JavaScript values are not a supported interchange contract; standard `JSON.stringify` semantics apply to values such as `undefined` and non-finite numbers.
