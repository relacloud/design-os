import type { PageNode } from "../types/node";

function reorder<T>(items: T[], from: number, to: number): T[] {
  if (from < 0 || to < 0 || from >= items.length || to >= items.length) return items;
  const copy = [...items];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export function reorderNode(root: PageNode, parentId: string, sourceIndex: number, targetIndex: number, slotName?: string): PageNode {
  if (sourceIndex === targetIndex) return root;
  if (root.id === parentId) {
    if (slotName) {
      const items = root.slots?.[slotName];
      if (!items) return root;
      return { ...root, slots: { ...root.slots, [slotName]: reorder(items, sourceIndex, targetIndex) } };
    }
    return { ...root, children: reorder(root.children, sourceIndex, targetIndex) };
  }
  return {
    ...root,
    children: root.children.map((child) => reorderNode(child, parentId, sourceIndex, targetIndex, slotName)),
    ...(root.slots
      ? { slots: Object.fromEntries(Object.entries(root.slots).map(([name, children]) => [name, children.map((child) => reorderNode(child, parentId, sourceIndex, targetIndex, slotName))])) }
      : {}),
  };
}
