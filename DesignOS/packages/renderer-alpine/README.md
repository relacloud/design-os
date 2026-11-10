# @designos/renderer-alpine

Browser DOM renderer for DesignOS pages whose component map resolves to HTML tags. `renderAlpinePage` creates a fragment; `mountAlpinePage` mounts it and returns cleanup. Pass `initialize: (container) => Alpine.initTree(container)` to activate Alpine directives after mounting.

Named page regions use `slot` attributes; the host owns Alpine state and directive semantics. The shared DOM runtime filters inline event-handler props and dangerous URL schemes.
