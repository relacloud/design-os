# @designos/renderer-svelte

Svelte **runtime** target adapter for canonical DesignOS `PageDocument` values. `createSvelteRenderer(runtime, options)` uses `@designos/renderer-core` traversal and slot projection, then delegates instance creation to a host runtime.

```ts
import { createSvelteRenderer } from "@designos/renderer-svelte";

const renderPage = createSvelteRenderer(hostRuntime, {
  components: { Layout: LayoutComponent, Text: TextComponent },
  // registry: componentRegistry, // optional; supplies manifest rules for legacy slots
});
const runtimeTree = renderPage(pageDocument);
```

`hostRuntime.createComponent(input)` receives the mapped `component`, authored `props`, recursively rendered default `children`, recursively rendered `slots` keyed by slot name, original `node`, `parentId`, `slotName`, and a `missing` flag. The host owns the returned tree representation and how it mounts/renders it. Map values may be supplied as a record or `Map`.

Unknown component types throw by default. Supply `hostRuntime.missingComponent(type, input)` to render a fallback; alternatively set `throwOnMissing: false` to pass the unresolved node to `createComponent` with `component: undefined` and `missing: true`.

The package does not import Svelte or choose component instantiation primitives. Svelte's APIs and component representation vary across major versions and contexts (client/server, legacy/runes); no DesignOS host-runtime ABI or component-construction schema is specified. The injected `SvelteHostRuntime` is therefore an explicit integration boundary, **not** a claim of compatibility with a particular Svelte API or generated Svelte artifact. The renderer neither compiles templates nor emits Svelte source. Shared renderer-core remains authoritative for recursive traversal and declared/legacy slot composition; when manifest rules such as the legacy sole-slot projection are required, pass the relevant registry.
