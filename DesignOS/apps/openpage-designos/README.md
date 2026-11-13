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

The original OpenPage editor-specific stores, routes, publishing layer, and selection wrappers are intentionally not copied; DesignOS owns those concerns in this app.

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
