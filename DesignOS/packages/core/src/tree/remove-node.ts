import { PageNode } from "../types/node";

export function removeNode(
  root: PageNode,
  nodeId: string
): PageNode {

  return {
    ...root,

    children: root.children
      .filter(
        child => child.id !== nodeId
      )
      .map(
        child =>
          removeNode(
            child,
            nodeId
          )
      )
  };
}