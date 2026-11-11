# designos

> Framework-Agnostic Visual Website Builder

designos is an open, developer-first visual website-building platform that separates page creation from frontend framework implementation.

Developers build and register reusable components once, create pages visually using a drag-and-drop editor, and render the resulting pages in multiple frontend frameworks using framework-specific renderers.

designos's core principle is:

> Build pages once, store them as framework-independent JSON, and render them anywhere.

---

# Vision

Modern visual builders are often tightly coupled to a specific frontend framework, runtime, CMS, or hosting platform.

designos aims to provide:

- Framework-independent page definitions
- Visual drag-and-drop page building
- Reusable component authoring
- Portable page data
- Lightweight production runtimes
- Full developer ownership

designos allows teams to maintain complete control over:

- Components
- Styling
- Data sources
- Hosting
- Deployment
- Persistence

without being locked into a specific vendor ecosystem.

---

# Core Architecture

```text
┌─────────────────────┐
│ Shared Components   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ designos Editor     │
│ Drag & Drop Builder │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Page JSON           │
│ Framework Neutral   │
└──────────┬──────────┘
           │
           ▼

   ┌─────────────┐
   │ React       │
   │ Renderer    │
   └─────────────┘

   ┌─────────────┐
   │ Vue         │
   │ Renderer    │
   └─────────────┘

   ┌─────────────┐
   │ Angular     │
   │ Renderer    │
   └─────────────┘
```

---

# Monorepo Structure

```text
designos/

├── apps/
│   └── playground-react/
│
├── packages/
│
│   ├── core/
│
│   ├── editor/
│
│   ├── renderer-react/
│
│   ├── compiler-core/
│
│   ├── renderer-vue/
│
│   ├── compiler-react/
│
│   ├── compiler-vue/

│   ├── compiler-angular/

│   ├── compiler-web/

│   ├── compiler-svelte/

│   ├── compiler-solid/
│
├── docs/
│
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

---

# Packages

## @designos/core

Shared contracts, schemas, validation, registry, tree operations, and utilities.

### Responsibilities

- Page schema
- Component manifests
- Validation
- Component registry
- Tree manipulation
- Serialization
- Migrations
- Shared types

### Example

```ts
import {
  createPage,
  createNode
} from "@designos/core";
```

---

## @designos/editor

Visual website builder.

### Features

- Component library
- Drag-and-drop
- Canvas
- Property editor
- Live preview
- Save/load JSON
- Optional host-configured page publishing

### Example

```tsx
<Editor
  registry={registry}
  components={components}
/>
```

Pass a `publisher` object and stable `pageId` to expose the **Publish** action. Its `publish({ page, pageId, expectedRevision })` method receives a cloned, framework-neutral `PageDocument` and returns `{ revision, url? }`. The editor carries the returned revision forward for optimistic concurrency and displays progress, success, failure, and an optional safe HTTP(S) page link. The host owns authentication, authorization, persistence, and the actual publish destination; this is separate from the editor's local draft autosave. The regular customer-facing JSON export action is intentionally omitted. The OpenPage, Puck, and Play Editor demos use a browser-local adapter only; its `localStorage` record is not SaaS persistence or a deployable public page.

Editor chrome is rendered in an isolated Shadow DOM by default, so app-level global selectors and resets do not cascade into the editor. Set `isolateStyles={false}` only when host styling is intentionally desired. The page canvas renders in a same-origin iframe by default. Host stylesheets are mirrored into that frame by default, while `preview.stylesheets` can load CSS only into the canvas. The frame keeps its own vertical scrolling even if a mirrored host `body` rule disables scrolling. To keep preview styles separate from the host document, disable host-style syncing and provide the preview stylesheet URL:

```tsx
<Editor
  registry={registry}
  components={components}
  preview={{ syncHostStyles: false, stylesheets: [uiLibraryStylesheetUrl] }}
/>
```

With host-style syncing disabled, include any styles the page needs in `stylesheets`. `preview.mode: "inline"` opts out of iframe isolation. This follows [Puck's documented iframe preview approach](https://puckeditor.com/docs/integrating-puck/styling), with a DesignOS DnD bridge to preserve cross-frame drops.

---

## @designos/renderer-react

React runtime renderer.

### Responsibilities

- Render page JSON
- Resolve components
- Render nested trees
- Handle missing components

### Example

```tsx
<Render
  data={page}
  components={components}
/>
```

---

## @designos/renderer-vue

Vue runtime renderer.

### Responsibilities

- Render the same page JSON
- Resolve Vue components
- Maintain compatibility with Core

---

## Compiler Packages

The initial compiler layer transforms shared component implementations into framework-specific output while keeping page JSON separate from component implementation IR.

### `@designos/compiler-core`

Provides the framework-neutral `ComponentIR`, diagnostics, target registry, plugin lifecycle, normalization, and compilation pipeline.

### `@designos/compiler-react`

Generates React/TSX components from the shared `ComponentIR`.

### `@designos/compiler-vue`

Generates Vue single-file components from the same `ComponentIR`.

### Additional targets

- `@designos/compiler-angular` generates standalone Angular components.
- `@designos/compiler-web` generates static HTML or custom-element JavaScript.
- `@designos/compiler-svelte` generates Svelte components.
- `@designos/compiler-solid` generates Solid TSX components.

The compiler consumes component implementations. The editor and runtime continue to consume `PageDocument` JSON.

### Examples

```text
@designos/compiler-react
@designos/compiler-vue
@designos/compiler-angular
```

---

# Development Workflow

## 1. Component Creation

Developers create components and manifests.

```ts
export const HeroManifest = {
  type: "Hero",

  displayName: "Hero",

  fields: [
    {
      name: "title",
      label: "Title",
      type: "text",
      required: true
    }
  ]
};
```

---

## 2. Component Registration

```ts
const registry =
  new ComponentRegistry();

registry.register(
  HeroManifest
);
```

---

## 3. Visual Editing

```text
Drag Component
      ↓
Edit Properties
      ↓
Save JSON
```

---

## 4. Page Output

Example page document:

```json
{
  "version": "1.0.0",
  "meta": {
    "title": "Homepage"
  },
  "root": {
    "id": "root",
    "type": "Container",
    "props": {},
    "children": [
      {
        "id": "hero-1",
        "type": "Hero",
        "props": {
          "title": "Welcome to designos"
        },
        "children": []
      }
    ]
  }
}
```

---

## 5. Frontend Rendering

### React Example

```tsx
import { Render }
from "@designos/renderer-react";

export default function App() {
  return (
    <Render
      data={page}
      components={{
        Hero,
        Container
      }}
    />
  );
}
```

### React and Vue render examples

The workspace includes two Vite apps that render the same OpenPage starter `PageDocument` using separate framework-specific component maps:

```bash
pnpm exec turbo run build --filter=@designos/compiler-cli... # once after a clean checkout
pnpm --filter react-example-app dev
pnpm --filter vue-example-app dev
```

Each app is independently buildable with `pnpm --filter <app-name> build`.

Both examples import the same `apps/shared-designos/openpage-page.json` `PageDocument` and the generated framework-specific component map in `dist/designos/<target>`. Their `compile:designos` scripts run the global CLI against `apps/shared-designos/designos.project.json`; the compiler output is build-time implementation code, while the page data stays neutral JSON. The editor apps similarly compile only their explicitly modeled components and keep richer, unmodeled components app-owned. Vite writes the deployable website to `dist/site`, separate from compiler artifacts in `dist/designos`; publish only `dist/site` as the static website. For a clean checkout, build the CLI and its transitive dependencies with `pnpm exec turbo run build --filter=@designos/compiler-cli...` before invoking an app-specific build/typecheck/dev command; Turbo's workspace build/dev dependency graph does this automatically for root tasks.

---

# Design Principles

| Principle | Description |
|------------|------------|
| Framework Independence | Page format works across frameworks |
| Shared Authoring | Components follow a common specification |
| Extensibility | New frameworks can be added |
| Separation of Concerns | Editor, runtime and compilation are isolated |
| Lightweight Runtime | Production apps install only required renderers |
| Developer Ownership | No vendor lock-in |
| Schema Versioning | Long-term content compatibility |
| Open Architecture | Easy integration with external systems |

---

# Roadmap

## Phase 1: Core Foundation

- Shared page schema
- Component manifests
- Validation engine
- React renderer

## Phase 2: Editor MVP

- Canvas
- Component library
- Property editor
- Save/load page JSON

## Phase 3: Editor Enhancements

- Drag and drop
- Nested layouts
- Undo/redo
- Responsive preview

## Phase 4: Persistence

- Database integration
- Page versioning
- Publishing workflows

## Phase 5: Framework Expansion

- Vue renderer
- Angular renderer

## Phase 6: Compiler Integration

- Shared component authoring
- Cross-framework compilation
- Build pipeline
- ComponentIR and target registry foundation
- React and Vue generator foundations

---

# Technology Stack

| Area | Technology |
|--------|------------|
| Monorepo | Turborepo |
| Package Manager | PNPM |
| Language | TypeScript |
| Validation | Zod |
| State Management | Zustand |
| Drag and Drop | DnD Kit |
| Testing | Vitest |
| Build Tool | tsup |
| Demo Apps | Vite |
| Versioning | Changesets |

---

# Getting Started

## Install Dependencies

```bash
pnpm install
```

## Start Development

```bash
pnpm dev
```

## Build Packages

```bash
pnpm build
```

## Run Tests

```bash
pnpm test
```

## Type Check

```bash
pnpm typecheck
```

---

# Current Status

🚧 Early Development

Initial packages:

- `@designos/core`
- `@designos/editor`
- `@designos/renderer-react`

are being implemented to validate the framework-independent architecture and visual page-building workflow.

---

# Long-Term Goal

designos aims to become a framework-agnostic visual website platform that enables developers to:

1. Build reusable components once.
2. Create pages visually.
3. Store pages in a common JSON format.
4. Render the same content across multiple frontend frameworks.
5. Retain complete ownership of deployment, infrastructure, and source code.

---

# Contributing

Contributions are welcome.

Before opening a pull request:

1. Ensure all tests pass.
2. Run linting and type checks.
3. Follow existing coding conventions.
4. Document any new public APIs.

---

# License

MIT License

Copyright (c) designos Contributors
















✅ Components
✅ Search
✅ Categories
✅ Layers
✅ Duplicate
✅ Delete
✅ Drag Reorder
✅ Property Editing
✅ Viewports
✅ JSON Drawer
✅ Undo / Redo
✅ Shortcuts
