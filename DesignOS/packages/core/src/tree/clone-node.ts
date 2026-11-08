import type { PageNode } from "../types/node";
import { createId } from "../utils/create-id";

export function cloneNode(node: PageNode): PageNode {
  return {
    ...node,
    id: createId(),
    children: node.children.map(cloneNode),
    ...(node.slots
      ? {
          slots: Object.fromEntries(
            Object.entries(node.slots).map(([name, children]) => [name, children.map(cloneNode)]),
          ),
        }
      : {}),
  };
}
