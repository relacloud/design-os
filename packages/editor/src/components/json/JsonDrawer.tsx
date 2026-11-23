import { useEffect, useRef, useState } from "react";
import { migratePageDocument, validatePageAgainstRegistry } from "@designos/core";
import type { ComponentRegistry } from "@designos/core";
import { useEditorStore } from "../../store/editor-store";

interface Props { registry: ComponentRegistry }

export function JsonDrawer({ registry }: Props) {
  const page = useEditorStore((state) => state.page);
  const setPage = useEditorStore((state) => state.setPage);
  const toggleJsonDrawer = useEditorStore((state) => state.toggleJsonDrawer);
  const inputRef = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied">("idle");

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        toggleJsonDrawer();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleJsonDrawer]);

  function startEditing() {
    setError(null);
    setCopyStatus("idle");
    setValue(JSON.stringify(page, null, 2));
    setEditing(true);
  }

  async function copyJson() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(page, null, 2));
      setCopyStatus("copied");
      setError(null);
      window.setTimeout(() => setCopyStatus("idle"), 1800);
    } catch (cause) {
      setCopyStatus("idle");
      setError(cause instanceof Error ? `Unable to copy page JSON: ${cause.message}` : "Unable to copy page JSON");
    }
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(page, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    const baseName = page.meta.title?.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "designos-page";
    anchor.href = url;
    anchor.download = `${baseName}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function applyValue(source: string) {
    try {
      const parsed: unknown = JSON.parse(source);
      const migrated = migratePageDocument(parsed, registry);
      const issues = validatePageAgainstRegistry(migrated.root, registry);
      if (issues.length) {
        setError(issues.map((issue) => `${issue.path || "page"}: ${issue.message}`).join("\n"));
        return false;
      }
      setPage(migrated);
      setError(null);
      setEditing(false);
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Invalid page JSON");
      return false;
    }
  }

  async function importFile(file?: File) {
    if (!file) return;
    try {
      const source = await file.text();
      setValue(source);
      applyValue(source);
    } catch (cause) {
      setError(cause instanceof Error ? `Unable to read JSON file: ${cause.message}` : "Unable to read JSON file");
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div
      className="dos-json-overlay"
      style={{ position: "fixed", inset: 0, zIndex: 1000, display: "flex", alignItems: "flex-end", justifyContent: "center", background: "rgba(0, 0, 0, 0.44)" }}
      onMouseDown={(event) => { if (event.target === event.currentTarget) toggleJsonDrawer(); }}
    >
      <section className="dos-json-drawer" style={{ width: "100%", height: "min(56vh, 540px)", minHeight: 240, display: "flex", flexDirection: "column", overflow: "hidden", color: "#fafafa", background: "#0f0f12", border: "1px solid #2a2a2f", borderBottom: 0, borderRadius: "14px 14px 0 0", boxShadow: "0 -16px 50px rgba(0, 0, 0, 0.42)" }} role="dialog" aria-modal="true" aria-label="Page JSON">
        <div className="dos-json-header">
          <div className="dos-json-title"><strong>Page JSON</strong><span>{editing ? "Edit the current page data" : "Inspect, import, or export page data"}</span></div>
          <div className="dos-json-actions">
            <input ref={inputRef} type="file" accept="application/json,.json" aria-label="Import page JSON file" style={{ display: "none" }} onChange={(event) => void importFile(event.target.files?.[0])} />
            <button type="button" onClick={() => inputRef.current?.click()}>Import JSON</button>
            <button type="button" onClick={exportJson}>Export JSON</button>
            {!editing && <button type="button" onClick={() => void copyJson()}>{copyStatus === "copied" ? "Copied" : "Copy JSON"}</button>}
            {editing ? (
              <>
                <button type="button" className="dos-primary-button" onClick={() => applyValue(value)}>Apply</button>
                <button type="button" onClick={() => { setEditing(false); setError(null); }}>Cancel</button>
              </>
            ) : <button type="button" onClick={startEditing}>Edit</button>}
            <button type="button" className="dos-json-close" aria-label="Close Page JSON" onClick={toggleJsonDrawer}>×</button>
          </div>
        </div>
        {error && <div role="alert" className="dos-json-error">{error}</div>}
        <div className="dos-json-body">
          {editing ? (
            <textarea aria-label="Page JSON editor" value={value} onChange={(event) => setValue(event.target.value)} spellCheck={false} />
          ) : (
            <pre>{JSON.stringify(page, null, 2)}</pre>
          )}
        </div>
      </section>
    </div>
  );
}
