# @designos/renderer-dom

Shared browser-DOM adapter for target renderers whose runtime components are custom elements or native DOM tags. `renderDomPage` converts a canonical DesignOS `PageDocument` to a `DocumentFragment`; `mountDomPage` replaces a host container and returns a cleanup function.

The component map selects a tag name for each authored type, with optional `textProp` handling. Named page regions use native `slot` attributes. The adapter filters inline event-handler props and dangerous URL schemes, preserves property values for complex custom-element props, and uses an explicit missing-component marker. This package depends on core and renderer-core, not compiler packages.
