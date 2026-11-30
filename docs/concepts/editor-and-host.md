# The editor and the host application

**Status:** Current integration overview. The implementation details below describe `packages/editor` and may evolve between releases.

The editor provides a React-based visual authoring experience, but it does not assemble every part of an authoring application. The host supplies the component definitions and their React preview implementations, and decides how authored data is identified, stored, published, and shared.

## Inputs the host supplies

The `Editor` requires both a `ComponentRegistry` and a separate map of React components. The registry provides the component metadata used by authoring features; the React map provides the executable components used to preview page nodes. The editor does not turn registry metadata into React components at runtime or discover a generated component map on its own. The host prepares and passes both inputs.

The optional `preview` configuration controls whether page content renders inline or in a same-origin iframe, can mirror host styles into that frame, and can add iframe-only stylesheets. This changes the preview environment; it does not replace the host's responsibility for supplying preview components.

## Drafts are browser-local

The current editor automatically saves page edits to browser `localStorage` after draft restoration succeeds. The default key is `designos-page`; hosts can pass `draftStorageKey` to scope a draft, for example by project and page. Because the default is shared, applications editing multiple pages should provide distinct keys.

On startup, the editor loads the saved page, migrates it against the active registry, and checks compatibility. If saved data cannot be parsed, validated, migrated, or reconciled with the registry, the editor preserves the original data and disables autosave rather than overwriting it. The user can download the preserved data or explicitly discard it and start fresh.

This is a local recovery draft, not durable or shared application storage. The host remains responsible for its own persistence, backup, identity, and synchronization requirements.

## Publishing is a host integration

Page publishing is optional. When the host supplies a `PagePublisher` together with a stable `pageId`, the editor exposes a **Publish Page** action. It passes a page snapshot, the page identity, and an optional `expectedRevision` to the adapter. The adapter returns a revision and may return a URL; the editor uses the returned revision for the next publish attempt.

The interface is a connection point, not a publishing service. The host implements authentication, authorization, persistence, revision/conflict policy, and any staging, deployment, or routing behavior. Without a publisher, the editor still supports authoring and its browser-local draft behavior; it does not publish pages itself.

## Design values have a separate integration

Design editing is configured separately from page publishing. The host supplies an initial `DesignDocument`, a site/design identity, and a `DesignPublisher`, along with either a kit design manifest or a custom design panel. Changes update the editor preview immediately, but are not included in page autosave or saved automatically. The design drawer invokes the supplied publisher only when the user selects **Publish Design**.

The host decides what that design-publish operation means—saving, staging, or deploying—and owns its persistence and access policy. Page documents and design documents remain distinct data and publishing flows.

## History persistence is optional

The editor can use its in-memory page history without a persistence adapter. To load and save history across editor sessions, the host supplies `PageHistoryPersistence` and a `pageId`; that adapter owns the storage mechanism, whether browser storage, an API, or a database. Page-history persistence is separate from both local draft autosave and page publishing.

## Responsibility at a glance

| Concern               | Editor provides                                             | Host application provides                                                             |
| --------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Component preview     | Preview canvas and rendering integration                    | Registry and React component map                                                      |
| Local drafts          | Browser `localStorage` autosave and restore safeguards      | A scoped `draftStorageKey` when needed; durable or shared storage if required         |
| Page publishing       | Optional publish UI and `PagePublisher` contract            | Publisher implementation, identity, security, persistence, and revision policy        |
| Design editing        | Optional design panel, preview projection, and publish UI   | Initial design data and `DesignPublisher` behavior                                    |
| History               | In-memory editing history and optional persistence contract | Durable history adapter and page identity, if persistence is wanted                   |
| Application lifecycle | Editing experience                                          | Routing, user/session policy, backups, deployment, and application-specific workflows |

These boundaries let an application use the editor with only the integrations it needs. The adapter interfaces do not imply that DesignOS supplies a backend, authentication system, durable database, or deployment service.

## Further reading

- [DesignOS Architecture](../architecture.md)
- [Page Documents](page-documents.md)
- [Rendering Pages](rendering.md)
- [Editor component props](../../packages/editor/src/components/Editor.tsx)
- [Page publisher contract](../../packages/editor/src/types/page-publisher.ts)
- [Design editor options](../../packages/editor/src/types/editor-design.ts)
- [History persistence contract](../../packages/editor/src/types/page-history.ts)
- [Draft storage implementation](../../packages/editor/src/utils/storage.ts)
- [Build a React editor integration](../guides/build-react-editor.md)
