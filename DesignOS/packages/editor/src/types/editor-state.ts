import {
  PageDocument,
  PageNode
} from "@designos/core";

export type Viewport =
  | "desktop"
  | "tablet"
  | "mobile";

export interface EditorState {

  page: PageDocument;

  selectedNodeId?:
    string;

  viewport:
    Viewport;

  jsonDrawerOpen:
    boolean;

  past:
    PageDocument[];

  future:
    PageDocument[];

  canUndo:
    boolean;

  canRedo:
    boolean;

  copiedNode:
  PageNode | null;

  setPage(
    page: PageDocument
  ): void;

  setViewport(
    viewport: Viewport
  ): void;

  toggleJsonDrawer(): void;

  selectNode(
    nodeId?: string
  ): void;

  addNode(
    parentId: string,
    node: PageNode,
    slotName?: string
  ): void;

  removeNode(
    nodeId: string
  ): void;

  updateNodeProps(
    nodeId: string,
    props: Record<
      string,
      unknown
    >
  ): void;

  moveNode(
    nodeId: string,
    destinationId: string,
    slotName?: string
  ): void;

  duplicateNode(
    nodeId: string
  ): void;

  reorderNode(
    parentId: string,
    sourceIndex: number,
    targetIndex: number,
    slotName?: string
  ): void;

  undo(): void;

  redo(): void;

  reset(): void;

  copySelectedNode(): void;

  pasteNode(): void;
}
