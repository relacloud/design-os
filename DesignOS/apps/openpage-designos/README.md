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
- Update `src/page.ts` to change the starter landing page.
- Update `src/registry.ts` to expose additional editable fields or variants.
- The visual block implementations remain in `src/openpage/blocks`, copied from OpenPage and isolated from its original Zustand editor stores.
- Use the **Container** block from the Layout category to nest other DesignOS components. It exposes a default `Container content` slot and supports narrow, wide, and full-width layouts.

The original OpenPage editor-specific stores, routes, publishing layer, and selection wrappers are intentionally not copied; DesignOS owns the editor, while this app owns the dashboard and its project model.

## Dashboard and projects

The app opens to an OpenPage-styled dashboard with **Start from scratch** and **Use the OpenPage starter** flows. The dashboard lists local sites and supports search, draft/published filtering, rename, duplicate, and delete actions. Demo projects remain drafts; the Published filter is a UI scaffold until a host defines what publish means. Each project currently contains one editable page, a shared site theme, and site settings; the IDs and storage model are project/site scoped so they can grow toward multipage support without making the editor own dashboard behavior.

Project records live in this browser's `localStorage` under `openpage-designos:projects:v1`. Editor autosaves use a separate key for each project and page. The first-run migration preserves the existing `designos-page` draft and OpenPage site-design value when they validate. Invalid project data is not overwritten; the app falls back to a starter project and reports that persistence is unavailable. Projects are browser-local only: there is no account sync, server database, hosting, or deployment integration in this demo.

The page and design publish buttons remain host contracts. The local demo adapters illustrate callbacks and revisions, not durable production publishing. A real app developer should replace those adapters with authenticated, tenant-scoped persistence/deployment logic appropriate to their product.

## Site design

Use **Design** in the editor toolbar to change the shared OpenPage theme. The panel includes all ten OpenPage presets; expandable background, text, accent, and border color groups; body, display, and mono font selectors; and separate default/large radius controls. Edits update the page preview immediately inside its iframe, including the selected Google Font families. They are kept as temporary editor-session state and are not part of page undo/redo, autosave, or page publishing. Choose **Publish Design** to invoke the host's separate `DesignPublisher` contract. The demo adapter is illustrative; a consuming app decides what its design publisher does.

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
