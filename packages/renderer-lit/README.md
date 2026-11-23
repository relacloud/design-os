# @designos/renderer-lit

DOM runtime renderer for DesignOS pages whose Lit components are registered as custom elements. `renderLitPage` creates a fragment and `mountLitPage` mounts it; provide a map from authored component names to custom-element tags.

Named slots use the browser's native `slot` attribute. The host must define Lit elements before mounting; this package does not duplicate Lit's template compiler or component lifecycle.
