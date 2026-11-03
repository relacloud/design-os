import { PageNode } from "../types/node";
import { NodeSearchResult } from "./types";

export function findNode(
  root: PageNode,
  nodeId: string,
  parent?: PageNode
): NodeSearchResult | undefined {
  if (root.id === nodeId) {
    return {
      node: root,
      parent
    };
  }

  for (const child of root.children) {
    const result = findNode(
      child,
      nodeId,
      root
    );

    if (result) {
      return result;
    }
  }

  return undefined;
}