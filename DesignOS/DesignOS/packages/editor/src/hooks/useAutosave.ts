import { useEffect, useRef } from "react";
import { useEditorStore } from "../store/editor-store";
import type { ComponentRegistry } from "@designos/core";
import { savePage } from "../utils/storage";

export function useAutosave(enabled = true, registry?: ComponentRegistry, storageKey?: string) {
  const page = useEditorStore((state) => state.page);
  const skipInitialWrite = useRef(true);

  useEffect(() => {
    if (!enabled) return;
    if (skipInitialWrite.current) {
      skipInitialWrite.current = false;
      return;
    }
    savePage(page, registry, storageKey);
  }, [enabled, page, registry, storageKey]);
}
