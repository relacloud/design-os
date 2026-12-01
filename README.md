# DesignOS

**Build components once. Render anywhere.**

DesignOS is a framework-neutral architecture for defining reusable UI components and composing structured page documents.

It separates four concerns that are often tightly coupled:

- **Component Development** - Defining reusable UI building blocks.
- **Component Generation** - Producing framework-compatible implementations from those definitions.
- **Page Authoring** - Creating and editing structured page content.
- **Page Rendering** - Displaying page content within a target framework application.

Rather than coupling content, editors, and frontend frameworks together, DesignOS keeps page content independent from the technology used to render it.

## Core Principles

```text
Component Definition ≠ Component Implementation

Page Content ≠ Rendering Technology

Authoring Experience ≠ Runtime Environment
```

This allows component definitions, page content, and rendering infrastructure to evolve independently while sharing a common page model.

## What DesignOS Enables

- Portable page documents
- Reusable components and component kits
- Framework-specific rendering integrations
- Visual page authoring
- AI-friendly structured content models
- Integration with existing applications and architectures

## Documentation

- [DesignOS Architecture](docs/architecture.md)
- [Page Documents](docs/concepts/page-documents.md)
- [Components, Manifests, and Kits](docs/concepts/components-and-kits.md)
- [Component Compilation](docs/concepts/compilation.md)
- [Rendering Pages](docs/concepts/rendering.md)
- [The Editor and the Host Application](docs/concepts/editor-and-host.md)
- [Build, Compile, and Render a Component Kit](docs/guides/build-compile-render.md)
- [Build a React Editor Integration](docs/guides/build-react-editor.md)
- [Author and Validate a PageDocument](docs/guides/author-page-document.md)
- [Render a PageDocument in Laravel with Blade](docs/guides/render-page-in-laravel.md)
- [Tailwind example repository](https://github.com/relacloud/designos-tailwind-example)
- [Component Kit Specification](docs/specifications/component-kits.md)

## Credits

DesignOS builds on [Builder.io Mitosis](https://github.com/BuilderIO/mitosis) for cross-framework component compilation and integrates with open-source ecosystems including [React](https://react.dev/), [Vue](https://vuejs.org/), [Angular](https://angular.dev/), [Svelte](https://svelte.dev/), [Preact](https://preactjs.com/), [Solid](https://www.solidjs.com/), [Qwik](https://qwik.dev/), and Laravel/Blade. Thank you to their maintainers and contributors.

## Who Is It For?

DesignOS is intended for teams building applications that need structured, reusable page content and a way to author or render that content within their existing technology stack.
