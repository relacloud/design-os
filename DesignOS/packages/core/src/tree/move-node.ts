import { PageNode } from "../types/node";
import { addNode } from "./add-node";
import { extractNode } from "./extract-node";

export function moveNode(
  root: PageNode,
  nodeId: string,
  destinationId: string
): PageNode {

  if (
    nodeId === destinationId
  ) {
    return root;
  }

  const {
    root: cleanedTree,
    extracted
  } = extractNode(
    root,
    nodeId
  );

  if (!extracted) {
    return root;
  }

  return addNode(
    cleanedTree,
    destinationId,
    extracted
  );
}