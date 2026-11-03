import {
  ComponentRegistry
} from "@designos/core";

import {
  useSelectedNode
} from "./useSelectedNode";

export function useSelectedManifest(
  registry: ComponentRegistry
) {

  const node =
    useSelectedNode();

  if (!node) {
    return undefined;
  }

  return registry.get(
    node.type
  );
}