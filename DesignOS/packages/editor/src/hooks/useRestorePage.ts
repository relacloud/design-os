import { useEffect, useState } from "react";
import { ComponentRegistry, migratePageDocument, validatePageAgainstRegistry } from "@designos/core";
import { useEditorStore } from "../store/editor-store";
import { loadPage, savePage } from "../utils/storage";

export type RestoreStatus = "loading" | "ready" | "blocked";

export function useRestorePage(registry: ComponentRegistry): RestoreStatus {
  const setPage = useEditorStore((state) => state.setPage);
  const [status, setStatus] = useState<RestoreStatus>("loading");

  useEffect(() => {
    try {
      const stored = loadPage();
      if (!stored) {
        setStatus("ready");
        return;
      }
      const migrated = migratePageDocument(stored, registry);
      const registryIssues = validatePageAgainstRegistry(migrated.root, registry);
      if (registryIssues.length) {
        const details = registryIssues.map((issue) => `${issue.path || "page"}: ${issue.message}`).join("; ");
        throw new Error(`Saved page is incompatible with the active component registry: ${details}`);
      }
      if (migrated.version !== stored.version && !savePage(migrated, registry)) {
        throw new Error("Migrated page passed validation but could not be persisted; autosave remains disabled to preserve the original document");
      }
      setPage(migrated);
      setStatus("ready");
    } catch (error) {
      console.error("Failed to restore saved page; preserving the original stored data and disabling autosave", error);
      setStatus("blocked");
    }
  }, [registry, setPage]);

  return status;
}
