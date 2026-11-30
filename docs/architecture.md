# DesignOS Architecture

DesignOS separates two related workflows: compiling reusable components and authoring or rendering pages that use those components. The workflows meet through stable component types, but they do not compile the same data or have to run in the same application.

```mermaid
flowchart LR
  subgraph BUILD[Component build — build time]
    SOURCE[Component source<br/>ComponentIR or .lite.tsx]
    MANIFEST[Component manifest<br/>stable type and editor metadata]
    COMPILER[DesignOS compiler<br/>selected target]
    OUTPUT[Generated target components<br/>and declared resources]
    SOURCE --> COMPILER
    MANIFEST --> COMPILER
    COMPILER --> OUTPUT
  end

  subgraph AUTHOR[Page authoring — authoring time]
    CATALOG[Manifest registry]
    PREVIEW[Target component map<br/>for editor preview]
    EDITOR[Optional DesignOS editor<br/>or another authoring tool]
    PAGE[PageDocument<br/>structured page data]
    CATALOG --> EDITOR
    PREVIEW --> EDITOR
    EDITOR --> PAGE
  end

  subgraph RUNTIME[Page rendering — application runtime]
    HOST[Host application loads<br/>target components and mappings]
    RENDERER[Target renderer]
    VIEW[Rendered page]
    PAGE --> RENDERER
    OUTPUT --> HOST
    HOST --> RENDERER
    RENDERER --> VIEW
  end

  MANIFEST -. stable component type .-> PAGE
```

## 1. Define and compile components

A component has two complementary parts:

- Its **manifest** gives it a stable `type` and describes editor-facing information such as its display name, fields, slots, and capabilities.
- Its **implementation** defines how it behaves and renders. Current compiler inputs include the existing `ComponentIR` format and Mitosis-compatible `.lite.tsx` source with a component manifest.

The compiler processes component implementations for a selected target at build time. A project can also declare styles and other assets. The resulting target files and any emitted registry are generated artifacts; they are not `PageDocument` data and do not replace the neutral manifest or canonical source.

For component kits, the [Component Kit Specification](specifications/component-kits.md) describes how package metadata, component sources, manifests, compiler inputs, editor adapters, and optional design manifests relate. Kit schema versions and compiler project schema versions are separate contracts.

## 2. Author page data

A `PageDocument` is structured page data: it contains a version, page metadata, and a root `PageNode`. Nodes refer to components by their stable `type`, with instance `props`, child nodes, and, where applicable, named slots. The document does not store source file paths, generated module paths, or framework component names.

The component manifest registry supplies the information an authoring tool needs to describe and validate component instances. DesignOS's React editor receives that registry and a separate map of React components for its canvas preview. The editor does not turn neutral component source into React components itself; the host supplies the preview map, for example by using generated target output or another compatible implementation. The editor is optional: an application can author `PageDocument` data through another tool or its own code.

Page content and design settings are separate contracts. A versioned `DesignDocument` can carry design-token values and is passed separately when previewing or rendering a page; it is not merged into the `PageDocument`.

## 3. Render page data in an application

At runtime, an application gives a target renderer the `PageDocument`, its separate `DesignDocument`, and a component map that associates stable page-node types with target-specific implementations. A component registry can also be supplied for slot composition and manifest-aware behavior. The renderer traverses the page tree, resolves children and slots, and delegates each node to the mapped component. The result is rendered output for the host framework or platform.

The generated registry, when available for a target, helps connect stable manifest types to generated modules. The host application remains responsible for loading and wiring the right target components into the renderer. A renderer consumes page data and implementations; it does not compile the page document into component source.

## 4. Ownership boundaries

| Part                                | Responsibility                                                                                                                                    |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Component manifest                  | Stable component identity and editor-facing fields, slots, capabilities, and defaults.                                                            |
| Component implementation            | Canonical component behavior and structure in a supported compiler input format.                                                                  |
| Compiler                            | Transform component implementations for a selected target and emit target-specific files, metadata, and declared resources.                       |
| `PageDocument` and `DesignDocument` | Hold page composition and design values as separate data contracts.                                                                               |
| Editor                              | Author page/design data and preview it using the registry and component map supplied by its host.                                                 |
| Renderer                            | Combine page/design data with a target component map to produce rendered output.                                                                  |
| Host application                    | Choose and configure tools and targets; load component maps; integrate routing, durable persistence, authentication, publication, and deployment. |

These boundaries let an application use only the parts it needs. For example, it can compile components without using the DesignOS editor, author page data without compiling a kit, or use a renderer with a host-maintained component map.

## 5. What the shared contracts do—and do not—mean

The shared contracts give page data a stable component identity and keep its structure independent from target module paths. They do not make every target implementation identical: supported behavior depends on the component source, compiler, and target. A successful build is evidence that output was generated, not a blanket claim that every target behaves the same.

The architecture can be summarized as two separate flows connected by stable component types:

1. **Component flow:** manifest and implementation → target compilation → generated target components.
2. **Page flow:** manifest registry and preview components → page authoring → `PageDocument` → host renderer and target components → rendered page.

## Further reading

- [Component Kit Specification](specifications/component-kits.md)
- [Version 1 example component kit](specifications/examples/component-kit/designos.kit.json)
- [Version 2 example component kit](specifications/examples/component-kit-v2/designos.kit.json)
