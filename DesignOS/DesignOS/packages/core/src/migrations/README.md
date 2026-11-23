# Page migrations

All page upgrades should pass through `migratePageDocument(value, registry)`. It accepts untrusted serialized input, validates the page schema before migration, applies registered transitions in order without skipping versions, and validates structure after every step. Each transition is a pure `from → to` function. Add one transition at a time to `MIGRATIONS`; never rewrite historical migrations after release.

The current chain contains one transition: `1.0.0 → 1.1.0`, implemented by `migrateLegacyChildrenToSlots`. It moves legacy children only when the component manifest declares exactly one slot, the component does not separately support generic children, and no explicit value already exists for that slot. Multi-slot and otherwise ambiguous child lists remain unchanged.

Unsupported older or newer versions, malformed input, failed post-migration validation, and migration cycles throw `PageMigrationError` with the source version and structured issue strings. Callers must retain the original document and must not autosave fallback/default state over it. The editor restore path validates against the active registry before enabling autosave and offers a download of the preserved saved JSON when restore is blocked.
