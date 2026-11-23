import type { PageNode } from "../types/node";
import { cloneNode } from "./clone-node";

export function duplicateNode(root: PageNode, nodeId: string): PageNode {
  const clonedRoot = structuredClone(root);

  function walk(node: PageNode): boolean {
    const collections = [node.children, ...Object.values(node.slots ?? {})];
    for (const collection of collections) {
      const index = collection.findIndex((child) => child.id === nodeId);
      if (index >= 0) {
        collection.splice(index + 1, 0, cloneNode(collection[index]));
        return true;
      }
      for (const child of collection) {
        if (walk(child)) return true;
      }
    }
    return false;
  }

  walk(clonedRoot);
  return clonedRoot;
}
