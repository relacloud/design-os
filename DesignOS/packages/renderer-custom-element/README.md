# @designos/renderer-custom-element

Companion renderer adapter package for the Mitosis compiler target `customElement` (`runtime` target). It shares canonical `PageDocument` traversal and named-slot handling through `@designos/renderer-core`.

Use `createRenderer(adapter, options)` to supply the host-owned target runtime or artifact adapter. This package does not bundle a framework runtime or the compiler. For artifact targets, the adapter serializes the render-node view into the target format; for runtime targets, it maps the view to target-native components.
