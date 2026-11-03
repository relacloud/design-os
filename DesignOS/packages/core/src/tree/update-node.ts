import { PageNode } from "../types/node";

export function updateNode(
  root: PageNode,
  nodeId: string,
  updater: (
    node: PageNode
  ) => PageNode
): PageNode {
  if (root.id === nodeId) {
    return updater(root);
  }

  return {
    ...root,

    children: root.children.map(
      child =>
        updateNode(
          child,
          nodeId,
          updater
        )
    )
  };
}