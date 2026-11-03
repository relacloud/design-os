import { PageNode } from "../types/node";

export interface ExtractResult {
  root: PageNode;
  extracted?: PageNode;
}

export function extractNode(
  root: PageNode,
  nodeId: string
): ExtractResult {

  let extracted:
    | PageNode
    | undefined;

  const children =
    root.children
      .filter(child => {
        if (
          child.id === nodeId
        ) {
          extracted = child;
          return false;
        }

        return true;
      })
      .map(child => {
        const result =
          extractNode(
            child,
            nodeId
          );

        if (
          result.extracted
        ) {
          extracted =
            result.extracted;
        }

        return result.root;
      });

  return {
    root: {
      ...root,
      children
    },
    extracted
  };
}