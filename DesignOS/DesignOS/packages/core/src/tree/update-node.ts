import type { PageNode } from "../types/node";

export function updateNode(root: PageNode, nodeId: string, updater: (node: PageNode) => PageNode): PageNode {
  if (root.id === nodeId) return updater(root);
  return {
    ...root,
    children: root.children.map((child) => updateNode(child, nodeId, updater)),
    ...(root.slots
      ? { slots: Object.fromEntries(Object.entries(root.slots).map(([name, children]) => [name, children.map((child) => updateNode(child, nodeId, updater))])) }
      : {}),
  };
}
