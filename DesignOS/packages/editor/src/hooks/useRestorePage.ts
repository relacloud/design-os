import { useEffect } from "react";
import { ComponentRegistry, migrateLegacyChildrenToSlots } from "@designos/core";
import { useEditorStore } from "../store/editor-store";
import { loadPage } from "../utils/storage";

interface Props {
  registry: ComponentRegistry;
}

export function useRestorePage(registry: ComponentRegistry) {
  const setPage = useEditorStore((state) => state.setPage);

  useEffect(() => {
    const page = loadPage();
    if (!page) return;
    try {
      setPage(page.version === "1.0.0" ? migrateLegacyChildrenToSlots(page, registry) : page);
    } catch (error) {
      console.error("Failed to migrate saved page; preserving its original content", error);
      setPage(page);
    }
  }, [registry, setPage]);
}
