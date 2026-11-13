import { useEffect } from "react";
import { useEditorStore } from "../store/editor-store";
import { subscribeToPreviewFrameDocuments } from "../utils/preview-frame-registry";

export function useKeyboardShortcuts(enabled = true) {
  const undo = useEditorStore((state) => state.undo);
  const redo = useEditorStore((state) => state.redo);
  const selectedNodeId = useEditorStore((state) => state.selectedNodeId);
  const removeNode = useEditorStore((state) => state.removeNode);
  const selectNode = useEditorStore((state) => state.selectNode);
  const toggleJsonDrawer = useEditorStore((state) => state.toggleJsonDrawer);
  const copySelectedNode = useEditorStore((state) => state.copySelectedNode);
  const pasteNode = useEditorStore((state) => state.pasteNode);

  useEffect(() => {
    if (!enabled) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tagName = target?.tagName?.toLowerCase();
      const editingText = tagName === "input" || tagName === "textarea" || Boolean(target?.isContentEditable);
      if (editingText) return;

      const mod = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      const isUndo = mod && key === "z" && !event.shiftKey;
      const isRedo = (mod && key === "z" && event.shiftKey) || (event.ctrlKey && key === "y");

      if (isUndo) {
        event.preventDefault();
        undo();
        return;
      }
      if (isRedo) {
        event.preventDefault();
        redo();
        return;
      }
      if (mod && key === "c") {
        event.preventDefault();
        copySelectedNode();
        return;
      }
      if (mod && key === "v") {
        event.preventDefault();
        pasteNode();
        return;
      }
      if (event.key === "Delete" && selectedNodeId) {
        event.preventDefault();
        removeNode(selectedNodeId);
        return;
      }
      if (event.key === "Escape") {
        selectNode(undefined);
        return;
      }
      if (mod && key === "j") {
        event.preventDefault();
        toggleJsonDrawer();
      }
    };

    const attachedWindows = new Set<Window>();
    const attach = (targetWindow: Window, active: boolean) => {
      if (active && !attachedWindows.has(targetWindow)) {
        targetWindow.addEventListener("keydown", handleKeyDown);
        attachedWindows.add(targetWindow);
      } else if (!active && attachedWindows.delete(targetWindow)) {
        targetWindow.removeEventListener("keydown", handleKeyDown);
      }
    };

    attach(window, true);
    const unsubscribe = subscribeToPreviewFrameDocuments((previewDocument, active) => {
      const previewWindow = previewDocument.defaultView;
      if (previewWindow) attach(previewWindow, active);
    });

    return () => {
      unsubscribe();
      attachedWindows.forEach((targetWindow) => targetWindow.removeEventListener("keydown", handleKeyDown));
      attachedWindows.clear();
    };
  }, [
    enabled,
    undo,
    redo,
    removeNode,
    selectedNodeId,
    selectNode,
    toggleJsonDrawer,
    copySelectedNode,
    pasteNode,
  ]);
}
