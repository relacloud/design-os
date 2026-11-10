# React render example

This Vite app renders the same framework-neutral five-block OpenPage starter `PageDocument` used by `apps/openpage-designos`, using `@designos/renderer-react` and a local React component map.

From the monorepo root:

```bash
pnpm --filter react-example-app dev
pnpm --filter react-example-app build
```

The page fixture intentionally remains authored as DesignOS JSON; only the component implementations are React-specific.
