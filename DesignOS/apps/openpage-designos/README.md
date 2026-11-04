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

The original OpenPage editor-specific stores, routes, publishing layer, and selection wrappers are intentionally not copied; DesignOS owns those concerns in this app.
