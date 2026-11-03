import { PageNode } from "../types/node";

function reorder<T>(
  items: T[],
  from: number,
  to: number
): T[] {

  const copy =
    [...items];

  const [item] =
    copy.splice(
      from,
      1
    );

  copy.splice(
    to,
    0,
    item
  );

  return copy;
}

export function reorderNode(
  root: PageNode,
  parentId: string,
  sourceIndex: number,
  targetIndex: number
): PageNode {

  if (
    sourceIndex ===
    targetIndex
  ) {
    return root;
  }

  if (
    root.id ===
    parentId
  ) {

    return {
      ...root,

      children:
        reorder(
          root.children,
          sourceIndex,
          targetIndex
        )
    };

  }

  return {

    ...root,

    children:
      root.children.map(
        child =>
          reorderNode(
            child,
            parentId,
            sourceIndex,
            targetIndex
          )
      )

  };
}