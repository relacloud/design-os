import { useEffect, useRef } from "react";
import { useEditorStore } from "../store/editor-store";
import type { PageHistoryPersistence } from "../types/page-history";

interface Options {
  pageId?: string;
  history?: PageHistoryPersistence;
  enabled?: boolean;
}

export function useHistoryPersistence({ pageId, history, enabled = true }: Options): void {
  const past = useEditorStore((state) => state.past);
  const replaceHistory = useEditorStore((state) => state.replaceHistory);
  const hydrated = useRef(false);
  const lastSaved = useRef<string | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    hydrated.current = false;
    lastSaved.current = undefined;
    if (!enabled || !history || !pageId) return () => undefined;

    void history.load({ pageId }).then((entries) => {
      if (cancelled) return;
      replaceHistory(entries);
      hydrated.current = true;
    }).catch((error) => {
      console.error("Failed to load page history; continuing with in-memory history", error);
      if (!cancelled) hydrated.current = true;
    });

    return () => {
      cancelled = true;
    };
  }, [enabled, history, pageId, replaceHistory]);

  useEffect(() => {
    if (!enabled || !history || !pageId || !hydrated.current) return;
    const serialized = JSON.stringify(past);
    if (serialized === lastSaved.current) return;
    lastSaved.current = serialized;
    void history.save({ pageId, entries: past }).catch((error) => {
      console.error("Failed to save page history; current editor history remains available", error);
    });
  }, [enabled, history, pageId, past]);
}
