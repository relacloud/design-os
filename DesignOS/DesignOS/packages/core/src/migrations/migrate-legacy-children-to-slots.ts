import { PAGE_SCHEMA_VERSION } from "../constants/versions";
import type { ComponentRegistry } from "../registry/component-registry";
import type { PageDocument } from "../types/page";
import type { PageNode } from "../types/node";

const PREVIOUS_PAGE_SCHEMA_VERSION = "1.0.0";

function migrateNode(node: PageNode, registry: ComponentRegistry): PageNode {
  const manifest = registry.get(node.type);
  const soleSlot = manifest?.slots?.length === 1 ? manifest.slots[0] : undefined;
  const hasExplicitSlotValue = soleSlot ? Object.hasOwn(node.slots ?? {}, soleSlot.name) : true;
  const migrateChildren = Boolean(soleSlot && !manifest?.capabilities?.canHaveChildren && !hasExplicitSlotValue && node.children.length > 0);

  let rawSlots: PageNode["slots"] = node.slots ? { ...node.slots } : undefined;
  if (migrateChildren && soleSlot) {
    rawSlots ??= {};
    rawSlots[soleSlot.name] = node.children;
  }

  const slots = rawSlots
    ? Object.fromEntries(Object.entries(rawSlots).map(([name, children]) => [name, children.map((child) => migrateNode(child, registry))]))
    : undefined;
  const children = migrateChildren ? [] : node.children.map((child) => migrateNode(child, registry));

  return { ...node, children, ...(slots ? { slots } : {}) };
}

/** Migrates 1.0.0 legacy children to a single named slot only when unambiguous. */
export function migrateLegacyChildrenToSlots(page: PageDocument, registry: ComponentRegistry): PageDocument {
  if (page.version === PAGE_SCHEMA_VERSION) return page;
  if (page.version !== PREVIOUS_PAGE_SCHEMA_VERSION) {
    throw new Error(`Cannot migrate page schema ${page.version}; expected ${PREVIOUS_PAGE_SCHEMA_VERSION}`);
  }
  return { ...page, version: PAGE_SCHEMA_VERSION, root: migrateNode(page.root, registry) };
}
