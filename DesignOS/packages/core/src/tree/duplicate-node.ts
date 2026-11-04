import {
  PageNode
} from "../types/node";

import {
  findNode
} from "./find-node";

import {
  cloneNode
} from "./clone-node";

export function duplicateNode(
  root: PageNode,
  nodeId: string
): PageNode {

  const clonedRoot =
    structuredClone(root);

  function walk(
    node: PageNode
  ): boolean {

    const index =
      node.children.findIndex(
        child =>
          child.id === nodeId
      );

    if (index >= 0) {

      const original =
        node.children[index];

      const clone =
        cloneNode(
          original
        );

      node.children.splice(
        index + 1,
        0,
        clone
      );

      return true;
    }

    return node.children.some(
      child =>
        walk(child)
    );
  }

  walk(clonedRoot);

  return clonedRoot;
}
