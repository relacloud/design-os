import type { PageNode } from "../types/node";
import { addNode } from "./add-node";
import { extractNode } from "./extract-node";
import { findNode } from "./find-node";

export function moveNode(root: PageNode, nodeId: string, destinationId: string, slotName?: string): PageNode {
  if (nodeId === destinationId || !findNode(root, destinationId)) return root;
  const { root: cleanedTree, extracted } = extractNode(root, nodeId);
  if (!extracted || findNode(extracted, destinationId) || !findNode(cleanedTree, destinationId)) return root;
  return addNode(cleanedTree, destinationId, extracted, slotName);
}
