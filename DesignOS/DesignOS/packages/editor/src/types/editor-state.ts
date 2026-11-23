import {
  PageDocument,
  PageNode
} from "@designos/core";
import type { PageHistoryEntry } from "./page-history";
import type { ApplyPageStateResult, PageChangeSummary } from "./page-agent";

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

  historyOpen:
    boolean;

  assistantOpen:
    boolean;

  designOpen:
    boolean;

  previewMode:
    boolean;

  past:
    PageHistoryEntry[];

  future:
    PageHistoryEntry[];

  canUndo:
    boolean;

  canRedo:
    boolean;

  copiedNode:
  PageNode | null;

  setPage(
    page: PageDocument,
    options?: { recordHistory?: boolean; label?: string }
  ): void;

  applyPageState(
    page: PageDocument,
    options?: { label?: string; source?: "manual" | "agent"; changes?: PageChangeSummary[] }
  ): ApplyPageStateResult;

  setViewport(
    viewport: Viewport
  ): void;

  toggleJsonDrawer(): void;

  toggleHistory(): void;

  toggleAssistant(): void;

  toggleDesign(): void;

  togglePreview(): void;

  replaceHistory(entries: PageHistoryEntry[]): void;

  jumpToHistory(entryId: string): void;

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
