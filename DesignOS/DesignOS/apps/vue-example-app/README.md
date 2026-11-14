# Vue render example

This Vite app renders the same framework-neutral five-block OpenPage starter `PageDocument` used by `apps/openpage-designos`, using `@designos/renderer-vue` and a local Vue component map.

From the monorepo root:

```bash
pnpm --filter vue-example-app dev
pnpm --filter vue-example-app build
```

The page fixture intentionally remains authored as DesignOS JSON; only the component implementations are Vue-specific.
