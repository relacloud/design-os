# @designos/renderer-core

`renderer-core` provides shared, framework-neutral traversal for target renderer packages. It consumes canonical `PageDocument` data, preserves authored props, children, named slots, parent/slot location, and projects legacy `children` into a sole declared slot when the component manifest permits that compatibility behavior. Traversal is synchronous and non-mutating.

Target packages supply a `RendererAdapter<T>` whose `renderNode` maps each `RenderNodeView<T>` into a framework-native value or a target-specific artifact node. `createRenderer` binds an adapter to a reusable page-render function; `renderPageDocument` is available for direct use. Component resolution, native mounting/hydration, async runtime resolvers, and host actions remain target/package responsibilities. Artifact adapters must define and validate their own output format rather than treating the generic render tree as Builder, Liquid, Mitosis, or template output.
`createDesignRuntime` provides target-neutral access to the separate `DesignDocument`. It resolves grouped string and numeric token values with explicit fallbacks and exposes the canonical DesignOS CSS-variable vocabulary while preserving the original document. Target renderer packages serialize that vocabulary through their native style mechanisms.

The core depends only on `@designos/core` and does not import compiler packages or UI framework runtimes.
