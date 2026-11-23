# @designos/renderer-rsc

Server-compatible renderer for the Mitosis `rsc` target. `Render` and `renderRscPage` map a DesignOS `PageDocument` to React elements using host-supplied Server Component mappings. The projection uses no browser APIs or client hooks.

Default children are React children; named DesignOS regions are passed as a `slots` prop. Missing nodes render as a fragment unless the host supplies `missingComponent`. This package shares the stateless element projection with `@designos/renderer-react` and remains independent of compiler implementations.
