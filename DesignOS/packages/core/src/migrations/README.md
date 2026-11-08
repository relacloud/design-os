# Page migrations

`migrateLegacyChildrenToSlots` upgrades page schema 1.0.0 to 1.1.0. It moves a component's legacy `children` into a named slot only when its manifest declares exactly one slot, the component does not separately support generic children, and no explicit value already exists for that slot. Multi-slot and otherwise ambiguous child lists remain unchanged. The migration is pure and repeatable for the current version.
