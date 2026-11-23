import { create } from "zustand";
import {
  PageDocument,
  createPage,
  addNode,
  removeNode,
  updateNode,
  moveNode,
  reorderNode,
  duplicateNode,
  findNode,
  cloneNode,
} from "@designos/core";
import type { PageHistoryEntry } from "../types/page-history";
import type { EditorState } from "../types/editor-state";

const createEmptyPage = (): PageDocument => createPage("Untitled Page");
const clonePage = (page: PageDocument): PageDocument => structuredClone(page);

function createHistoryEntry(page: PageDocument, label: string, source: PageHistoryEntry["source"] = "manual"): PageHistoryEntry {
  const random = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return { id: `history-${random}`, page: clonePage(page), label, source, timestamp: Date.now() };
}

function previousState(state: EditorState, label: string, source: PageHistoryEntry["source"] = "manual"): Pick<EditorState, "past" | "future" | "canUndo" | "canRedo"> {
  return {
    past: [...state.past, createHistoryEntry(state.page, label, source)],
    future: [],
    canUndo: true,
    canRedo: false,
  };
}

export const useEditorStore = create<EditorState>((set) => ({
  page: createEmptyPage(),
  selectedNodeId: undefined,
  viewport: "desktop",
  jsonDrawerOpen: false,
  historyOpen: false,
  assistantOpen: false,
  designOpen: false,
  previewMode: false,
  past: [],
  future: [],
  canUndo: false,
  canRedo: false,
  copiedNode: null,

  setPage: (page, options = {}) => set((state) => options.recordHistory === false
    ? { page }
    : { page, ...previousState(state, options.label ?? "Set page") }),

  applyPageState: (page, options = {}): import("../types/page-agent").ApplyPageStateResult => {
    const label = options.label ?? "Agent: Updated page";
    const random = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const versionId = `history-${random}`;
    set((state) => ({
      page: clonePage(page),
      past: [...state.past, { id: versionId, page: clonePage(state.page), label, source: options.source ?? "agent", timestamp: Date.now() }],
      future: [],
      canUndo: true,
      canRedo: false,
    }));
    return {
      status: "applied",
      versionId,
      summary: label,
      changes: options.changes ?? [],
      diagnostics: [],
    };
  },

  setViewport: (viewport) => set({ viewport }),
  toggleJsonDrawer: () => set((state) => ({ jsonDrawerOpen: !state.jsonDrawerOpen, historyOpen: false, assistantOpen: false, designOpen: false })),
  toggleHistory: () => set((state) => ({ historyOpen: !state.historyOpen, jsonDrawerOpen: false, assistantOpen: false, designOpen: false })),
  toggleAssistant: () => set((state) => ({ assistantOpen: !state.assistantOpen, jsonDrawerOpen: false, historyOpen: false, designOpen: false })),
  toggleDesign: () => set((state) => ({ designOpen: !state.designOpen, jsonDrawerOpen: false, historyOpen: false, assistantOpen: false })),
  togglePreview: () => set((state) => ({ previewMode: !state.previewMode, selectedNodeId: undefined, jsonDrawerOpen: false, historyOpen: false, assistantOpen: false, designOpen: false })),
  replaceHistory: (entries) => set({ past: entries, future: [], canUndo: entries.length > 0, canRedo: false }),

  jumpToHistory: (entryId) => set((state) => {
    const index = state.past.findIndex((entry) => entry.id === entryId);
    if (index < 0) return state;
    const selected = state.past[index];
    return {
      page: clonePage(selected.page),
      past: state.past.slice(0, index),
      future: [createHistoryEntry(state.page, "Restored current state", "restore"), ...state.future],
      canUndo: index > 0,
      canRedo: true,
    };
  }),

  selectNode: (nodeId) => set({ selectedNodeId: nodeId }),

  addNode: (parentId, node, slotName) => set((state) => ({
    page: { ...state.page, root: addNode(state.page.root, parentId, node, slotName) },
    ...previousState(state, "Added component"),
  })),

  removeNode: (nodeId) => set((state) => ({
    page: { ...state.page, root: removeNode(state.page.root, nodeId) },
    selectedNodeId: state.selectedNodeId === nodeId ? undefined : state.selectedNodeId,
    ...previousState(state, "Removed component"),
  })),

  updateNodeProps: (nodeId, props) => set((state) => ({
    page: {
      ...state.page,
      root: updateNode(state.page.root, nodeId, (node) => ({ ...node, props: { ...node.props, ...props } })),
    },
    ...previousState(state, "Updated properties"),
  })),

  moveNode: (nodeId, destinationId, slotName) => set((state) => ({
    page: { ...state.page, root: moveNode(state.page.root, nodeId, destinationId, slotName) },
    ...previousState(state, "Moved component"),
  })),

  reorderNode: (parentId, sourceIndex, targetIndex, slotName) => set((state) => ({
    page: { ...state.page, root: reorderNode(state.page.root, parentId, sourceIndex, targetIndex, slotName) },
    ...previousState(state, "Reordered component"),
  })),

  duplicateNode: (nodeId) => set((state) => ({
    page: { ...state.page, root: duplicateNode(state.page.root, nodeId) },
    ...previousState(state, "Duplicated component"),
  })),

  copySelectedNode: () => set((state) => {
    if (!state.selectedNodeId) return state;
    const found = findNode(state.page.root, state.selectedNodeId);
    return found ? { copiedNode: cloneNode(found.node) } : state;
  }),

  pasteNode: () => set((state) => {
    if (!state.copiedNode) return state;
    const pasted = cloneNode(state.copiedNode);
    return {
      page: { ...state.page, root: addNode(state.page.root, "root", pasted) },
      ...previousState(state, "Pasted component"),
    };
  }),

  undo: () => set((state) => {
    if (state.past.length === 0) return state;
    const previous = state.past[state.past.length - 1];
    return {
      page: clonePage(previous.page),
      past: state.past.slice(0, -1),
      future: [createHistoryEntry(state.page, previous.label, "restore"), ...state.future],
      canUndo: state.past.length > 1,
      canRedo: true,
    };
  }),

  redo: () => set((state) => {
    if (state.future.length === 0) return state;
    const next = state.future[0];
    return {
      page: clonePage(next.page),
      future: state.future.slice(1),
      past: [...state.past, createHistoryEntry(state.page, next.label, "restore")],
      canUndo: true,
      canRedo: state.future.length > 1,
    };
  }),

  reset: () => set({
    page: createEmptyPage(),
    selectedNodeId: undefined,
    viewport: "desktop",
    jsonDrawerOpen: false,
    historyOpen: false,
    assistantOpen: false,
    designOpen: false,
    previewMode: false,
    past: [],
    future: [],
    canUndo: false,
    canRedo: false,
  }),
}));
