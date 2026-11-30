# Page documents

**Status:** Implementation reference. This page describes the current `@designos/core` types, runtime schema, validators, and migration code. It is not a standalone JSON Schema or a promise that every consumer validates documents in the same way.

A `PageDocument` is the structured data for one page. It describes the page’s metadata and component tree; it does not contain component source code or generated framework modules. The host application can store, version, and publish the document according to its own policies. See [DesignOS Architecture](../architecture.md) for how page data connects to component compilation and rendering.

## Shape

The current core type is `PageDocument { version, meta, root }`:

- `version` is a string identifying the page schema version.
- `meta` is an object whose current optional fields are `title`, `slug`, `description`, `createdAt`, and `updatedAt`.
- `root` is the root `PageNode` in the page tree.

Each `PageNode` has a stable `id`, a component `type`, instance `props`, and a required `children` array. It may also include `meta` (`label`, `hidden`, or `locked`) and `slots`, a map from named slot keys to arrays of child nodes. The `type` identifies the component by the same stable identity used by its component manifest; it is not a source filename or generated module path.

A simplified example follows. `Page` and `example.hero` are illustrative component types; the consuming registry and component map must provide compatible implementations and manifests for the types a page uses.

```json
{
  "version": "1.1.0",
  "meta": {
    "title": "Home",
    "slug": "home"
  },
  "root": {
    "id": "root",
    "type": "Page",
    "props": {},
    "children": [
      {
        "id": "hero-1",
        "type": "example.hero",
        "props": {
          "title": "A page built with DesignOS"
        },
        "children": []
      }
    ]
  }
}
```

Named composition regions are represented under a node’s `slots`. Each key names a component slot, and its value is an array of child nodes; registry-aware validation can check the slot against that component’s manifest. The legacy/default `children` collection remains part of the current type; `children` and named slots are distinct data fields and should not be treated as interchangeable without a component manifest that makes the mapping clear.

Page content is separate from design-token values. A `DesignDocument`, when used, is a separate versioned value supplied to the renderer or editor integration; it is not a field inside `PageDocument`.

## Validation layers

The core package exposes a Zod `PageDocumentSchema` and a `validatePage` function. They cover different concerns from manifest-aware validation:

1. **Document shape:** `PageDocumentSchema.safeParse(value)` checks the current runtime shape, including required page fields, node fields, metadata types, and child/slot arrays.
2. **Basic page structure:** `validatePage(value)` parses that shape and checks non-empty node IDs and types, traverses children and slots, and reports duplicate node IDs. It returns `{ valid, issues }`, where each issue has a `path` and `message`.
3. **Component-registry rules:** `validatePageAgainstRegistry(root, registry)` checks that node types are registered and that component props, children, and named slots conform to the supplied manifests. This includes manifest-defined fields and slot constraints such as allowed component types and child counts.

A successful `validatePage` result alone does not establish that every component type exists in a particular kit or that its props and slots satisfy that kit’s manifests. Applications that need those checks must run the registry-aware validation with the intended registry. Validation is not persistence, publication, or deployment; those remain host responsibilities.

For a practical construction and validation example, see [Author and validate a PageDocument](../guides/author-page-document.md).

The repository currently exports the Zod schema from `@designos/core`; it does not provide a standalone PageDocument JSON Schema in the top-level `schemas/` directory. Keep schema validation distinct from registry-aware checks when building application validation flows.

## Versioning and migration

The current core page schema version constant is `1.1.0`. The exported `migratePageDocument(value, registry)` function validates the input and each migrated result. The current migration chain contains one transition, from `1.0.0` to `1.1.0`: it moves legacy `children` into a single declared named slot when the registry makes that conversion unambiguous. It preserves children in other cases. The migration function is explicit and requires a component registry; do not assume that arbitrary older, newer, or unknown versions can be migrated automatically.

Treat this as a summary of the current implementation. Check the source migration table and release notes when updating stored data across DesignOS versions; this page does not establish a general migration policy for future schema versions.

## Implementation sources

- [`PageDocument` and page metadata types](../../packages/core/src/types/page.ts)
- [`PageNode` and node metadata types](../../packages/core/src/types/node.ts)
- [Runtime page and node schemas](../../packages/core/src/schemas/page.schema.ts)
- [Basic page validation](../../packages/core/src/validation/validate-page.ts)
- [Manifest-aware page validation](../../packages/core/src/validation/validate-page-registry.ts)
- [Page migration implementation](../../packages/core/src/migrations/migrate-page-document.ts)
