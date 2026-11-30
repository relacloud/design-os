# Author and validate a PageDocument

**Status:** Implementation walkthrough verified against the current `@designos/core` APIs. It creates structured page data and validates it against a component manifest; it does not save, publish, or render the page.

A `PageDocument` stores page metadata and a tree of component instances. Each node refers to a stable component `type` and stores instance `props`; it does not contain the component's React implementation or source code. See [Page documents](../concepts/page-documents.md) for the current data shape and validation boundaries.

## 1. Install the core package

```bash
pnpm add @designos/core
```

For a source-checkout kit workflow, see [Build, Compile, and Render a Component Kit](build-compile-render.md). Use the manifest definitions associated with the kit whose components will consume the authored page.

## 2. Create a document from a component manifest

The manifest describes authoring fields and defaults. `createNodeFromManifest` creates a page node with a stable type, a generated instance ID, initial props, and any declared default slot content.

```ts
import {
  ComponentRegistry,
  PAGE_SCHEMA_VERSION,
  createNodeFromManifest,
  validatePage,
  validatePageAgainstRegistry,
} from "@designos/core";
import type { ComponentManifest, PageDocument } from "@designos/core";

const heroManifest: ComponentManifest = {
  type: "hero",
  displayName: "Hero",
  fields: [
    {
      name: "title",
      label: "Title",
      type: "text",
      required: true,
      defaultValue: "Build something great",
    },
  ],
};

const registry = new ComponentRegistry();
registry.register(heroManifest);

const root = createNodeFromManifest(heroManifest);
root.props.title = "A page built with DesignOS";

const page: PageDocument = {
  version: PAGE_SCHEMA_VERSION,
  meta: { title: "Home", slug: "home" },
  root,
};
```

This example uses the `hero` manifest as the document root, so the root type is also `hero`. For nested page content, place nodes in `children` when the parent supports generic children, or in named `slots` declared by its manifest. Slot names and component types are data contracts; use the kit's stable manifest values rather than deriving them from display labels.

## 3. Validate structure and component compatibility

Run both checks when the host needs to ensure the page fits a particular component registry:

```ts
const structure = validatePage(page);
if (!structure.valid) {
  throw new Error(
    structure.issues
      .map(({ path, message }) => `${path}: ${message}`)
      .join("\n"),
  );
}

const componentIssues = validatePageAgainstRegistry(page.root, registry);
if (componentIssues.length > 0) {
  throw new Error(
    componentIssues
      .map(({ path, message }) => `${path}: ${message}`)
      .join("\n"),
  );
}

const serialized = JSON.stringify(page, null, 2);
```

`validatePage` checks the runtime document shape, node IDs and types, tree traversal, and duplicate IDs. `validatePageAgainstRegistry` checks component types, props, children, and named slots against the supplied manifests. A valid result is specific to that registry; it is not a guarantee that another kit or renderer supports the same components.

`PageDocumentSchema` is also exported when an application needs direct Zod parsing. The repository does not currently publish a standalone PageDocument JSON Schema. See the [validation layers](../concepts/page-documents.md#validation-layers) for details.

## 4. Keep loading, persistence, and rendering in the host

`@designos/core` helps construct and validate the JSON value; it does not store or publish it. The host chooses how to load existing data, handle revisions, save backups, and authorize updates. Validation does not itself persist or publish a document.

A renderer also needs the runtime component implementations and, where required, a `DesignDocument`. Those are supplied separately from the `PageDocument`. Follow [Build, Compile, and Render a Component Kit](build-compile-render.md) for the React component-map path, or [Build a React editor integration](build-react-editor.md) for editor setup and browser-local draft behavior.

> **About `createPage()`:** The convenience factory returns a document whose root has type `Page`. Core validation and renderers treat that type like other component types; the factory does not register a manifest or provide a runtime component for it. If you use that form, register and supply a matching `Page` component, or choose a real component node as the root as this example does.

## Further reading

- [Page documents](../concepts/page-documents.md)
- [Build, Compile, and Render a Component Kit](build-compile-render.md)
- [Build a React editor integration](build-react-editor.md)
- [Rendering pages](../concepts/rendering.md)
- [Page migration implementation](../../packages/core/src/migrations/migrate-page-document.ts)
