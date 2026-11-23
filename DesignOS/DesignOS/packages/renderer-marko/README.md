# @designos/renderer-marko

Runtime adapter target for Marko-oriented hosts. This package deliberately does not depend on Marko or a compiler package: the ecosystem-specific Marko component lookup and component-input conventions are host-owned and are not specified by this repository.

Use `createMarkoRenderer(host, options)` with a host bridge:

- `resolveComponent(type)` maps a PageNode type to a host component, or returns `undefined`.
- `createElement(component, input)` turns that component plus its already-rendered composition into a host/runtime value.
- `onMissingComponent(type, input)` is an optional fallback. Without it, unresolved types throw an error.

`input` carries authored `props`, default `children`, named `slots`, `nodeId`, and optional `parentId`/`slotName`. Nested nodes are visited by `@designos/renderer-core`; its registry-aware legacy single-slot projection remains authoritative. The bridge receives slot values as named arrays and children separately. A host can map these to its chosen Marko rendering mechanism; this API does **not** claim compatibility with a particular Marko version, Marko tag/component input format, or renderer/server runtime.

The package also re-exports `renderPageDocument`, `resolveNodeComposition`, and renderer-core adapter types for lower-level integrations.
