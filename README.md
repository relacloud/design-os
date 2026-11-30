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

## Component Kits

Component-kit authors should follow the [DesignOS Component Kit Specification](docs/specifications/component-kits.md). New kits target the [version 2 kit schema](schemas/designos.kit.schema.v2.json) and [design-manifest schema](schemas/designos.design.schema.json); existing version 1 kits remain supported by the [version 1 kit schema](schemas/designos.kit.schema.json). The repository CLI validates both versions; the currently published CLI release validates version 1 only. The kit contract keeps canonical component sources framework-neutral and separates compiler inputs from editor adapters and generated target artifacts.

The [version 1 example kit](docs/specifications/examples/component-kit/designos.kit.json) includes a [compiler project](docs/specifications/examples/component-kit/designos.project.json). The [version 2 example kit](docs/specifications/examples/component-kit-v2/designos.kit.json) includes a [design manifest](docs/specifications/examples/component-kit-v2/designos.design.json) and a [compiler project](docs/specifications/examples/component-kit-v2/designos.project.json).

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
- [Component Kit Specification](docs/specifications/component-kits.md)

## Who Is It For?

DesignOS is intended for teams building applications that need structured, reusable page content and a way to author or render that content within their existing technology stack.
