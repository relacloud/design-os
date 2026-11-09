# @designos/renderer-webcomponent

Web Components renderer for DesignOS `PageDocument`. `renderWebComponentPage` returns a `DocumentFragment`; `mountWebComponentPage` replaces a container's content and returns cleanup. The component map resolves authored types to custom-element tags.

Named page regions are projected using the native `slot` attribute. Define/register custom elements before mounting. DOM traversal is shared through `@designos/renderer-dom` and uses the framework-neutral core model.
