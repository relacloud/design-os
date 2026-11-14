import type { PageNode } from "../types/node";

export function addNode(root: PageNode, parentId: string, nodeToAdd: PageNode, slotName?: string): PageNode {
  if (root.id === parentId) {
    if (slotName) {
      return {
        ...root,
        slots: {
          ...root.slots,
          [slotName]: [...(root.slots?.[slotName] ?? []), nodeToAdd],
        },
      };
    }
    return { ...root, children: [...root.children, nodeToAdd] };
  }

  return {
    ...root,
    children: root.children.map((child) => addNode(child, parentId, nodeToAdd, slotName)),
    ...(root.slots
      ? { slots: Object.fromEntries(Object.entries(root.slots).map(([name, children]) => [name, children.map((child) => addNode(child, parentId, nodeToAdd, slotName))])) }
      : {}),
  };
}
