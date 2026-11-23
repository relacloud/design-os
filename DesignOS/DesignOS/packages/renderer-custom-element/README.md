# @designos/renderer-custom-element

Custom Element runtime renderer for DesignOS `PageDocument`. `renderCustomElementPage` builds a `DocumentFragment`; `mountCustomElementPage` mounts it into a host element and returns cleanup. Map authored component types to registered custom-element tag names.

Named regions use native `slot` attributes. Register custom elements before mounting so their constructors and lifecycle callbacks activate normally. Shared DOM handling filters event-handler props and dangerous URL schemes.
