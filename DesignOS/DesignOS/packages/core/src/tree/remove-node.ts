import type { PageNode } from "../types/node";
import { extractNode } from "./extract-node";

export function removeNode(root: PageNode, nodeId: string): PageNode {
  return extractNode(root, nodeId).root;
}
