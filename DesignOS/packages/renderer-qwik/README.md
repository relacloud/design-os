# @designos/renderer-qwik

Runtime renderer bridge for the Mitosis compiler target `qwik`. It traverses canonical `PageDocument` instances through `@designos/renderer-core` and adapts each node to a component supplied by the host application.

## Usage

```ts
import { createQwikRenderer } from "@designos/renderer-qwik";

const renderPage = createQwikRenderer({
  components: {
    // Supply actual Qwik components (or host wrappers with this props contract).
    Page: (props) => hostCreateQwikElement(Page, props),
    Text: (props) => hostCreateQwikElement(Text, props),
  },
  // Optional: render missing types in a host-defined way. Without this callback,
  // an unmapped type throws with its DesignOS type and node id.
  onMissingComponent: ({ node }) => hostCreateQwikElement(Unknown, { type: node.type }),
});

const runtimeTree = renderPage(pageDocument);
```

Each mapped function receives authored node props plus `children` (an array of rendered default children), `slots` (a record of rendered named-slot arrays), and `designosId`. The renderer recursively maps every node, including nodes inside named slots. If the registry is passed in options, renderer-core's legacy single-slot projection applies; explicit slot content and default children retain renderer-core semantics. This package does not mutate the document.

## Runtime boundary and compatibility

Qwik components require the host's Qwik runtime/build context to produce and render Qwik-native output. This package intentionally has no Qwik dependency and does not claim that calling a component function directly is valid for every Qwik version or execution context. Instead, the mapping callbacks are the host-runtime integration boundary: wrap components using the host's supported Qwik element/JSX/QRL mechanism and return the host's runtime value. The resulting `runtimeTree` is therefore whatever the supplied mapping returns, not a serialized Qwik format.

There is no assumed external Qwik document/artifact schema here. The public output shape is exactly the mapping callback's output. Use `createRenderer(adapter, options)` for a different custom bridge; shared traversal remains authoritative for hierarchy and slot projection.
