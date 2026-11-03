import { PageNode } from "../types/node";
import { createId } from "../utils/create-id";

export function cloneNode(
  node: PageNode
): PageNode {
  return {
    ...node,

    id: createId(),

    children:
      node.children.map(
        cloneNode
      )
  };
}