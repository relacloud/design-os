import { PageNode } from "../types/node";

export function addNode(
  root: PageNode,
  parentId: string,
  nodeToAdd: PageNode
): PageNode {
  if (root.id === parentId) {
    return {
      ...root,

      children: [
        ...root.children,
        nodeToAdd
      ]
    };
  }

  return {
    ...root,

    children: root.children.map(
      child =>
        addNode(
          child,
          parentId,
          nodeToAdd
        )
    )
  };
}