import { useEffect } from "react";

import {
  useEditorStore
} from "../store/editor-store";

export function useKeyboardShortcuts() {

  const undo =
    useEditorStore(
      state =>
        state.undo
    );

  const redo =
    useEditorStore(
      state =>
        state.redo
    );

  const selectedNodeId =
    useEditorStore(
      state =>
        state.selectedNodeId
    );

  const removeNode =
    useEditorStore(
      state =>
        state.removeNode
    );

  const selectNode =
    useEditorStore(
      state =>
        state.selectNode
    );

  const toggleJsonDrawer =
    useEditorStore(
      state =>
        state.toggleJsonDrawer
    );

  const copySelectedNode =
    useEditorStore(
      state =>
        state.copySelectedNode
    );

  const pasteNode =
    useEditorStore(
      state =>
        state.pasteNode
    );

  useEffect(() => {

    function handleKeyDown(
      event: KeyboardEvent
    ) {

      const target =
        event.target as HTMLElement;

      const editingText =
        target instanceof
          HTMLInputElement ||
        target instanceof
          HTMLTextAreaElement ||
        target.isContentEditable;

      if (
        editingText
      ) {
        return;
      }

      const mod =
        event.ctrlKey ||
        event.metaKey;

      const isUndo =
        mod &&
        event.key.toLowerCase() ===
          "z" &&
        !event.shiftKey;

      const isRedo =
        (
          mod &&
          event.key.toLowerCase() ===
            "z" &&
          event.shiftKey
        ) ||
        (
          event.ctrlKey &&
          event.key.toLowerCase() ===
            "y"
        );

      /*
       * Undo
       */

      if (isUndo) {

        event.preventDefault();

        undo();

        return;
      }

      /*
       * Redo
       */

      if (isRedo) {

        event.preventDefault();

        redo();

        return;
      }

      /*
       * Copy
       */

      if (
        mod &&
        event.key.toLowerCase() ===
          "c"
      ) {

        event.preventDefault();

        copySelectedNode();

        return;
      }

      /*
       * Paste
       */

      if (
        mod &&
        event.key.toLowerCase() ===
          "v"
      ) {

        event.preventDefault();

        pasteNode();

        return;
      }

      /*
       * Delete Selected Node
       */

      if (
        event.key ===
          "Delete" &&
        selectedNodeId
      ) {

        event.preventDefault();

        removeNode(
          selectedNodeId
        );

        return;
      }

      /*
       * Escape
       */

      if (
        event.key ===
        "Escape"
      ) {

        selectNode(
          undefined
        );

        return;
      }

      /*
       * JSON Drawer
       */

      if (
        mod &&
        event.key.toLowerCase() ===
          "j"
      ) {

        event.preventDefault();

        toggleJsonDrawer();

      }
    }

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () =>
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );

  }, [
      undo,
      redo,
      removeNode,
      selectedNodeId,
      selectNode,
      toggleJsonDrawer,
      copySelectedNode,
      pasteNode
  ]);
}