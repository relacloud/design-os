# Puck in DesignOS

This app adapts the Puck demo component library into DesignOS. It includes Puck-inspired layout, typography, interactive, and content blocks: `Hero`, `Heading`, `Text`, `RichText`, `Button`, `Card`, `Grid`, `Flex`, `Space`, `Stats`, `Logos`, and `Template`.

The page is stored as a DesignOS `PageDocument`. Nested Puck slots become DesignOS child nodes, so Grid, Flex, and Template content can be maintained in the DesignOS layer tree and edited through the DesignOS inspector.

## Run

From the repository root:

```bash
pnpm install
pnpm --filter puck-designos dev
```

## Maintain

- Keep the starter page in `src/page.json` as a framework-neutral `PageDocument` fixture.
- Add or change component behavior in `src/components/*.lite.tsx` and its editor schema in the paired `*.designos.json` manifest.
- Update `designos.project.json` when adding or removing a source/manifest pair; `src/registry.ts` and `src/puck/components.tsx` consume the generated manifests and React components.
- Change shared styling in `src/index.css`.
- DesignOS owns the page tree, JSON, undo/redo, selection, and persistence behavior.

The original Puck runtime and Next.js routes are not required by this app; the reusable design system is expressed as native DesignOS components instead.
