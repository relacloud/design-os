import type { PageNodeMeta } from "./node-meta";

/** A stable named child collection owned by a component instance. */
export type PageNodeSlots = Record<string, PageNode[]>;

export interface PageNode {
  id: string;
  type: string;
  props: Record<string, unknown>;
  meta?: PageNodeMeta;
  /** Legacy/default child list, retained for existing documents and simple components. */
  children: PageNode[];
  /** Named composition regions. Omitted on legacy and slot-free nodes. */
  slots?: PageNodeSlots;
}
