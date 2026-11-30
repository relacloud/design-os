# Build, compile, and render a component kit

**Status:** Getting-started walkthrough for the DesignOS repository checkout. The kit validation and compiler build/compile steps were run against the version 1 kit example. Its kit manifest uses schema version 1, while its compiler project uses schema version 2; these are independent contracts.

This walkthrough follows the two separate flows: validate and compile component source into React artifacts, then render a `PageDocument` with the generated component map. The page document is not compiled by the component compiler. See [DesignOS Architecture](../architecture.md) for the overall model.

## 1. Build the compiler from a repository checkout

From the repository root, install dependencies and build the CLI with its workspace dependencies:

```bash
pnpm install --frozen-lockfile
pnpm exec turbo run build --filter=@designos/compiler-cli...
```

These are monorepo commands. In this checkout, invoke the built CLI entry point directly with Node; this keeps the example independent of whether the workspace has installed a `designos` executable shim.

## 2. Validate and compile the example kit

Validate the example kit from the repository root:

```bash
node packages/compiler-cli/dist/cli.js kit validate \
  --root docs/specifications/examples/component-kit
```

Validation checks the kit contract and is read-only; it does not generate target artifacts. Then compile the kit's `designos.project.json` to React:

```bash
node packages/compiler-cli/dist/cli.js compile \
  --target react \
  --project-root docs/specifications/examples/component-kit \
  --config designos.project.json
```

The default output directory is under the kit project root. This example produces:

```text
docs/specifications/examples/component-kit/dist/designos/react/
├── components.ts
├── manifests.json
└── src/components/Hero.tsx
```

`components.ts` exports a `components` map keyed by the stable manifest type (`hero`). `manifests.json` contains component metadata keyed by the same type. The generated React module comes from `src/components/Hero.lite.tsx`; the editor-specific file under `editor/previews/` is separate and is not used to generate this runtime map.

## 3. Render a page in a React host

A consuming React application installs the renderer and its React peer dependencies. From that application's directory:

```bash
pnpm add @designos/core @designos/renderer-react react@^19 react-dom@^19
```

Make the generated `components.ts` reachable from the host app's build (for example, through a workspace package or a relative import to the kit's generated `dist` directory). In a React entry module, supply that map and a page document to the renderer:

```tsx
import { createRoot } from "react-dom/client";
import { Render } from "@designos/renderer-react";
import type { DesignDocument, PageDocument } from "@designos/core";
import { components } from "../path-to-kit/dist/designos/react/components";

const page: PageDocument = {
  version: "1.1.0",
  meta: { title: "Home", slug: "home" },
  root: {
    id: "hero-1",
    type: "hero",
    props: {
      title: "A page built with DesignOS",
      description: "Component source and page content meet at render time.",
    },
    children: [],
  },
};

const design: DesignDocument = {
  schemaVersion: "1",
  siteId: "example-site",
  tokens: {},
};

createRoot(document.getElementById("root")!).render(
  <Render page={page} design={design} components={components} />,
);
```

Adjust the relative import to the location of the generated map in your application. The renderer's `registry` prop is optional for this simple node; pass a `ComponentRegistry` when your rendering integration needs manifest-aware behavior such as named-slot resolution. The current `Render` API requires a `DesignDocument`, so this example passes an empty token document even though the page does not use design tokens.

## Using an installed CLI

The commands above deliberately use the repository build, not the published CLI. The published package exposes the `designos` executable; after adding a compatible `@designos/compiler-cli` release to the kit project's development dependencies, run it with `pnpm exec designos` from that project root. Check that release's CLI documentation before using a project file: the example kit schema version and compiler-project schema version are independent, and release support can differ from the repository checkout.

## What this walkthrough does not do

Compilation creates target artifacts; it does not publish the kit, save or publish the `PageDocument`, configure application routes, or deploy the rendered page. The host application decides where generated modules live and owns its page storage and runtime setup. For authoring instead of rendering, see [The editor and the host application](../concepts/editor-and-host.md).

A successful compile is specific to the selected target and the diagnostics shown for the chosen components. If an example behaves differently in your setup, share the command output and target details in a [DesignOS issue](https://github.com/relacloud/design-os/issues) or propose an improvement.

## Further reading

- [Component kits](../concepts/components-and-kits.md)
- [Component compilation](../concepts/compilation.md)
- [Page documents](../concepts/page-documents.md)
- [Rendering pages](../concepts/rendering.md)
- [Component Kit Specification](../specifications/component-kits.md)
- [Compiler CLI package reference](../../packages/compiler-cli/README.md)
- [React renderer API](../../packages/renderer-react/src/components/Render.tsx)
