# Optional runtime data and actions

Runtime features are opt-in host integrations. They are not serialized into `PageDocument`, do not rewrite `PageNode.props`, and do not change the editor's authored source of truth.

## Derived runtime data

`Render` accepts a `resolvers` map keyed by component type and an optional out-of-band `dataContext`:

```tsx
<Render
  data={page}
  components={components}
  registry={registry}
  dataContext={{ locale: "en", catalogId: "summer" }}
  resolverRefreshKey={refreshCounter}
  resolvers={{
    ProductCard: {
      resolve: async ({ node, authoredProps, trigger, signal, dataContext }) => {
        const response = await fetch(`/api/products/${authoredProps.productId}`, { signal });
        if (!response.ok) throw new Error("Product lookup failed");
        return { product: await response.json() };
      },
      cache: productCache,
      cacheTtlMs: 30_000,
    },
  }}
  onResolutionError={(error, nodeId, componentType) => report(error, nodeId, componentType)}
/>
```

The lifecycle trigger is `initial`, `props-change` (including host data-context changes), `move` (parent/slot change), or `forced` (the refresh key changed). Every request receives an `AbortSignal`; obsolete requests are aborted and late responses ignored. While loading or after an error, authored props remain the render fallback. Components also receive `designosRuntime` with the separate `authoredProps`, `resolvedProps`, `status`, and optional `error`; resolved values override same-named authored props only in the render projection. They are never written back into the page document.

Caching is disabled by default. Supply `createRuntimeDataCache()` or another `RuntimeDataCache` implementation explicitly. The built-in cache is bounded, process-local, TTL-based, and supports key/global invalidation. Use `createRuntimeDataCacheKey()` to generate the same stable key for targeted invalidation. Forced and move triggers bypass cache; cyclic key input still resolves but is not cached. Cache values are read-only by contract and should be treated as derived data.

## Actions and forms

Runtime components may call `useDesignOSAction()` from the renderer package. The nearest node context enriches a request with `nodeId`, `componentType`, and out-of-band `dataContext`. The optional `Render.actionDispatcher` is the sole effect boundary and returns a structured `{ ok, data }` or `{ ok: false, error, code }` result. With no dispatcher, calls fail closed with `ACTION_UNAVAILABLE`.

The host dispatcher owns payload validation, authentication, authorization, CSRF protection, rate limiting, analytics policy, navigation policy, and server integrations. Secrets belong in the host/server environment, never in page JSON, resolver props, or browser rendering code. The framework-neutral contracts define transport shape only; they do not claim that a business integration exists merely because a component can dispatch an action.
