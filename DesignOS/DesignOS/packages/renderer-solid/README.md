# @designos/renderer-solid

Native Solid renderer for DesignOS `PageDocument`. `Render` accepts the saved page, a map from authored types to Solid components, and an optional component registry; `renderSolidPage` returns the Solid JSX tree directly.

Default children are passed as Solid children and named regions as a `slots` prop. The renderer uses the shared core projection for slot compatibility and renders an explicit fallback node for missing components.
