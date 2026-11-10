# @designos/renderer-vue

Native Vue 3 renderer for DesignOS `PageDocument`. `Render` accepts `data`, a mapping of component names to Vue components, and an optional core component registry. `renderVuePage` is available when the host needs a Vue VNode rather than the `Render` component.

Named `PageNode.slots` are exposed as Vue named slots; legacy `children` follow the shared single-slot projection rule. Missing component types render a `div` marked with `data-designos-missing`. The package depends on DesignOS core contracts and renderer-core, not compiler packages.
