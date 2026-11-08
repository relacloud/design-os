import { useEffect, useRef } from "react";
import { useEditorStore } from "../store/editor-store";
import { savePage } from "../utils/storage";

export function useAutosave() {
  const page = useEditorStore((state) => state.page);
  const skipInitialWrite = useRef(true);

  useEffect(() => {
    if (skipInitialWrite.current) {
      skipInitialWrite.current = false;
      return;
    }
    savePage(page);
  }, [page]);
}
