# Rendering pages

**Status:** Conceptual overview. Renderer packages have different execution and output models; this page explains the main boundaries, not a complete target-support matrix.

A renderer takes authored page data and combines it with compatible target components to produce output for an application or host environment. It does not compile a `PageDocument` into component source. Component implementations are compiled separately; see [Component Compilation](compilation.md).

## Shared page input, target-specific output

At the data boundary, a renderer works with a `PageDocument`. Where design values are used, a versioned `DesignDocument` is passed separately. A component map connects each stable `PageNode.type` to an implementation the target can use; a component registry may also provide manifests for slot composition or other manifest-aware behavior.

`renderer-core` supplies shared, non-mutating traversal of the page tree. It preserves props, children, named slots, and parent/slot location, then delegates each node to a target adapter. The adapter determines the result: it may produce a framework-native value or a target-specific artifact node. The shared traversal is not itself a React, Vue, Blade, or HTML renderer.

## Rendering packages have different jobs

| Kind                   | Result and use                                                                                                               | Example                                                                                        |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Framework renderer     | Produces a value for a framework runtime from a host-supplied component map.                                                 | React and Vue renderers                                                                        |
| Browser DOM adapter    | Converts page nodes to browser DOM, or mounts the result into a host container.                                              | `renderer-dom`, which returns a `DocumentFragment` or mounts into a container                  |
| Native server renderer | Uses host framework views and a type-to-view map to render page data on the server.                                          | `renderer-blade` for Laravel; it is a native PHP renderer separate from the React/Vue packages |
| Artifact serializer    | Serializes page data to a concrete output such as an HTML string; that output is an artifact, not a framework component map. | `renderer-html`                                                                                |

These examples illustrate different output contracts; package names alone do not establish that a package mounts, hydrates, compiles, or returns a particular framework value. Check the selected package’s API for its exact input, output, and host setup.

## The host application connects the pieces

The host chooses its renderer and target components, builds or maintains the component map, and calls the renderer with the page data. It also owns the surrounding application concerns—such as routes, durable storage, authentication, publishing, and deployment. A renderer may offer integration helpers, but it does not make those application policies universal.

The Blade path shows the separation clearly: the Blade compiler emits Blade templates and registry artifacts from component inputs; `renderer-blade` later combines a `PageDocument` with a trusted host view map to render in Laravel. The compiler output and the page document are distinct inputs to the host application.

Fallback behavior, mounting, and target-specific component behavior differ among packages. Treat the chosen package’s documentation and examples as the guide for that integration rather than assuming all renderers share the same runtime behavior.

## Further reading

- [DesignOS Architecture](../architecture.md)
- [Page Documents](page-documents.md)
- [Component Compilation](compilation.md)
- [Render a PageDocument in Laravel with Blade](../guides/render-page-in-laravel.md)
- [Renderer core](../../packages/renderer-core/README.md)
- [React renderer entry point](../../packages/renderer-react/src/components/Render.tsx)
- [Vue renderer](../../packages/renderer-vue/README.md)
- [DOM adapter](../../packages/renderer-dom/README.md)
- [HTML serializer](../../packages/renderer-html/README.md)
- [Blade renderer](../../packages/renderer-blade/README.md)
