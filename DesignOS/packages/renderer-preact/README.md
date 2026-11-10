# @designos/renderer-preact

Native Preact renderer for DesignOS `PageDocument`. `Render` accepts the saved page and a map from authored component types to Preact components. `renderPreactPage` returns Preact VNodes when the host needs direct control of the rendering entry point.

Named page slots are provided to components in a `slots` prop; default child nodes are passed as normal Preact children. The optional core registry applies the shared legacy single-slot projection rule. Missing component types render their descendants in a fragment.
