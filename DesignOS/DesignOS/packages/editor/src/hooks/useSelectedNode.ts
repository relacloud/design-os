import {
  findNode
} from "@designos/core";

import {
  useEditorStore
} from "../store/editor-store";

export function useSelectedNode() {

  const page =
    useEditorStore(
      state => state.page
    );

  const selectedNodeId =
    useEditorStore(
      state =>
        state.selectedNodeId
    );

  if (!selectedNodeId) {
    return undefined;
  }

  return findNode(
    page.root,
    selectedNodeId
  )?.node;
}