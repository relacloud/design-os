# Build a React editor integration

**Status:** Integration walkthrough based on the current `@designos/editor` API. The editor receives component metadata and React preview components as separate inputs; it does not compile kit source or discover compiler output itself.

## 1. Prepare React component artifacts

The editor preview needs React components, while its authoring controls need the matching component manifests. Generate both from the same kit with the React target of the compiler. For the repository example, follow [Build, Compile, and Render a Component Kit](build-compile-render.md), which builds the repository CLI and compiles the example kit.

The compiler output includes:

```text
<kit>/dist/designos/react/
├── components.ts
├── manifests.json
└── src/components/...
```

Keep the output tree available to the consuming app's bundler: the generated `components.ts` imports the generated component modules by relative path. Import `components.ts` and `manifests.json` from that same output directory. The registry metadata and React map must describe the same component types.

## 2. Install the editor runtime

In the React application, install the editor, core contracts, and React peer dependencies:

```bash
pnpm add @designos/core @designos/editor react@^19 react-dom@^19
```

Use package versions compatible with the kit and compiler version you chose. The compiler is a separate build-time tool; the editor package consumes its generated React map and does not invoke the compiler at runtime.

## 3. Register the kit and mount the editor

Adjust the artifact imports to the location where your app can resolve the generated kit output. With TypeScript, enable `resolveJsonModule` if importing `manifests.json` directly.

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ComponentRegistry, type ComponentManifest } from "@designos/core";
import { Editor } from "@designos/editor";
import { components } from "../path-to-kit/dist/designos/react/components";
import manifestsByType from "../path-to-kit/dist/designos/react/manifests.json";

const registry = new ComponentRegistry();
for (const manifest of Object.values(manifestsByType)) {
  registry.register(manifest as ComponentManifest);
}

const siteId = "acme-marketing";
const pageId = "home";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Editor
      registry={registry}
      components={components}
      draftStorageKey={`designos:${siteId}:${pageId}`}
    />
  </StrictMode>,
);
```

`ComponentRegistry` validates and indexes the manifest definitions used by the component library, inspector, and page checks. The `components` map supplies the executable React components rendered on the canvas. Their keys must match each manifest's stable `type` value; with the example kit, both use `hero`.

The editor's default preview is a same-origin iframe and it mirrors host styles by default. If the app's component styles are not available there, pass an explicit stylesheet URL with `preview={{ stylesheets: ["/assets/site.css"] }}` and replace the example path with a stylesheet served by your app. See the [preview options](../../packages/editor/src/types/editor-preview.ts).

## 4. Decide how authored pages are stored

The editor restores and autosaves a browser-local draft. Without a saved draft it starts with an empty **Untitled Page**. `draftStorageKey` scopes that local recovery data; choose a stable, distinct key for each site and page when users can edit more than one. This draft is not a server save, a shared document, or a deployment.

The current `Editor` props do not include a server-loaded `PageDocument` input. Loading existing pages and coordinating them with the editor state remain host-application work. The editor exposes its store through [`useEditor`](../../packages/editor/src/hooks/useEditor.ts); coordinate host loading with the editor's restore lifecycle rather than assuming that the `draftStorageKey` points to a backend.

## 5. Add only the host integrations you need

Publishing is optional. To show the **Publish Page** action, pass both a stable `pageId` and a host-implemented `PagePublisher`. The adapter receives the page snapshot and optional expected revision, then returns the new revision and optionally a URL. The host owns authentication, authorization, persistence, conflict handling, routing, and deployment; the interface itself does not provide a server.

Design editing and durable history are separate optional integrations. Design editing requires initial design data and a host publisher; durable history requires a host-supplied persistence adapter. None is needed for the basic editor shown above. See [The Editor and the Host Application](../concepts/editor-and-host.md) for the responsibility boundaries and contracts.

## Further reading

- [Build, Compile, and Render a Component Kit](build-compile-render.md)
- [The Editor and the Host Application](../concepts/editor-and-host.md)
- [Component Kits](../concepts/components-and-kits.md)
- [Page Documents](../concepts/page-documents.md)
- [Editor component props](../../packages/editor/src/components/Editor.tsx)
- [Page publisher contract](../../packages/editor/src/types/page-publisher.ts)
