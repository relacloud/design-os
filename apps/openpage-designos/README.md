# OpenPage in DesignOS

This app imports OpenPage's reusable landing-page blocks into DesignOS. The OpenPage editor stores blocks as `{ id, type, variant, props }`; the adapter converts those blocks into DesignOS `PageNode` objects and renders the existing block implementations through DesignOS's component map.

## Run

From the repository root:

```bash
pnpm install
pnpm --filter openpage-designos dev
```

Then open the Vite URL shown in the terminal.

## Maintain the app

- Add, duplicate, delete, reorder, and select blocks using the DesignOS editor.
- Edit block fields through the DesignOS inspector.
- Use DesignOS's JSON drawer, undo/redo, keyboard shortcuts, and autosave.
- Update `src/openpage/multipage-site.json` to change the Northstar starter site's pages, routes, or shared theme.
- Update `src/registry.ts` to expose additional editable fields or variants.
- The visual block implementations remain in `src/openpage/blocks`, copied from OpenPage and isolated from its original Zustand editor stores.
- Each block's `.lite.tsx` file is its framework-neutral source. The compiler generates target-specific components for the editor and client examples.
- Use the **Container** block from the Layout category to nest other DesignOS components. It exposes a default `Container content` slot and supports narrow, wide, and full-width layouts.

The original OpenPage editor-specific stores, routes, publishing layer, and selection wrappers are intentionally not copied; DesignOS owns the editor, while this app owns the dashboard and its project model.

## Dashboard and projects

The app opens to an OpenPage-styled dashboard with **Start from scratch** and **Use the OpenPage starter** flows. The dashboard lists local sites and supports search, draft/published filtering, rename, duplicate, and delete actions. Demo projects remain drafts; the Published filter is a UI scaffold until a host defines what publish means. Each project contains one or more pages, a shared site theme, and site settings. The app owns page creation, selection, rename, duplicate, delete, route selection, and project/page storage. DesignOS is keyed and remounted for the selected page, and remains a single-page editor.

Use the page control beside the editor's Dashboard button to create pages, switch the active page, rename or duplicate a page, and delete pages. A site must keep at least one page. Pages have stable IDs, separate display names and paths, and independent `PageDocument`s. Duplicating a page creates fresh page and node IDs; renaming changes its display name without silently changing its path or the document's metadata title. Deleting a page also attempts to remove its page-scoped editor draft and local history entry.

Project records live in this browser's `localStorage` under `openpage-designos:projects:v1`. A fresh install is seeded with the three-page Northstar site (Home, Features, Pricing); **Use the OpenPage starter** makes a separate editable copy. Existing local projects are preserved. Editor autosaves use a separate key for each project and page; the active page ID is kept in the project record and route. Invalid project data is not overwritten; the app falls back to a starter project and reports that persistence is unavailable. Projects are browser-local only: there is no account sync, server database, hosting, or deployment integration in this demo.

## React and Vue runtime examples

The React and Vue apps are client runtimes, not authoring tools. Each app's `dev`, `build`, or `typecheck` command runs `build-runtime-target.mjs`, which invokes the DesignOS compiler against this app's `designos.project.json` for that framework. It copies the generated component map and the shared `multipage-site.json` bundle into that example app's `src/generated/openpage/` directory. Tailwind runtime styles and the bundled site theme are applied by both clients.

Run either example from the repository root:

```bash
pnpm --filter react-example-app dev
pnpm --filter vue-example-app dev
```

The Home, Features, and Pricing links switch the rendered `PageDocument` by path. The page JSON and shared theme are compiled into each client bundle; the examples deliberately do not read OpenPage's browser `localStorage`. Changes made interactively in the authoring dashboard therefore do not automatically publish to these static examples. A consuming application can replace the bundled JSON with data from its own API or deployment contract.

The page and design publish buttons remain host contracts. The local demo adapters illustrate callbacks and revisions, not durable production publishing. A real app developer should replace those adapters with authenticated, tenant-scoped persistence/deployment logic appropriate to their product.

## Site design

Use **Design** in the editor toolbar to change the shared OpenPage theme. The panel includes all ten OpenPage presets; expandable background, text, accent, and border color groups; body, display, and mono font selectors; and separate default/large radius controls. Edits update the page preview immediately inside its iframe, including the selected Google Font families. They are kept as temporary editor-session state and are not part of page undo/redo, autosave, or page publishing. Choose **Publish Design** to invoke the host's separate `DesignPublisher` contract. The demo adapter is illustrative; a consuming app decides what its design publisher does.

## Editor appearance

Use the Sun/Moon control beside **Preview** to switch the DesignOS editor chrome between dark and light. This editor-owned preference styles the toolbar, panels, drawers, and workspace chrome only; the authored page stays in its isolated preview iframe with its own page and site-design styles unchanged. The preference is stored separately as `designos:editor-appearance:v1`; it does not update page JSON, project data, or the shared site theme.

## Page Assistant backend

OpenPage is wired to a browser-safe `PageAgent` adapter in `src/page-agent.ts`. It sends chat requests to `/api/page-agent` by default. Override the endpoint for a deployed backend with:

```bash
VITE_PAGE_AGENT_API_URL=https://your-saas.example.com/api/page-agent
```

Do not put an AI provider key in a `VITE_*` variable. The backend endpoint must authenticate the current user and tenant, call the model provider server-side, and return JSON in this shape:

```json
{
  "message": "Updated the hero headline.",
  "summary": "Updated the hero headline",
  "candidatePage": { "version": "1.1.0", "meta": {}, "root": {} },
  "baseRevision": "page-revision-17"
}
```

`candidatePage` is optional for conversational responses. When it is present, the editor validates it and immediately applies it as one `agent` version-history entry. Invalid candidates are rejected without changing the page. The browser adapter never receives or stores the provider API key. Implementing `/api/page-agent`, the model-provider SDK call, authentication, and tenant enforcement is intentionally outside this DesignOS repository; a consuming SaaS application supplies that endpoint.
