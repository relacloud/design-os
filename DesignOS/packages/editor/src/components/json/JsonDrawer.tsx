import { useRef, useState } from "react";
import { migratePageDocument, validatePageAgainstRegistry } from "@designos/core";
import type { ComponentRegistry } from "@designos/core";
import { useEditorStore } from "../../store/editor-store";

interface Props { registry: ComponentRegistry }

export function JsonDrawer({ registry }: Props) {
  const page = useEditorStore((state) => state.page);
  const setPage = useEditorStore((state) => state.setPage);
  const inputRef = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied">("idle");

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
    <div className="dos-json-drawer" style={{ height: 300, display: "flex", flexDirection: "column", background: "#ffffff", borderTop: "1px solid #e5e7eb" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 12, borderBottom: "1px solid #e5e7eb" }}>
        <strong>Page JSON</strong>
        <div style={{ display: "flex", gap: 8 }}>
          <input ref={inputRef} type="file" accept="application/json,.json" aria-label="Import page JSON file" style={{ display: "none" }} onChange={(event) => void importFile(event.target.files?.[0])} />
          <button type="button" onClick={() => inputRef.current?.click()}>Import JSON</button>
          <button type="button" onClick={exportJson}>Export JSON</button>
          {!editing && <button type="button" onClick={() => void copyJson()}>{copyStatus === "copied" ? "Copied" : "Copy JSON"}</button>}
          {editing ? (
            <>
              <button type="button" onClick={() => applyValue(value)}>Apply</button>
              <button type="button" onClick={() => { setEditing(false); setError(null); }}>Cancel</button>
            </>
          ) : <button type="button" onClick={startEditing}>Edit</button>}
        </div>
      </div>
      {error && <div role="alert" style={{ padding: 12, background: "#fee2e2", color: "#b91c1c", borderBottom: "1px solid #fecaca", fontSize: 12, whiteSpace: "pre-wrap", maxHeight: 80, overflow: "auto" }}>{error}</div>}
      {editing ? (
        <textarea aria-label="Page JSON editor" value={value} onChange={(event) => setValue(event.target.value)} spellCheck={false} style={{ flex: 1, border: "none", outline: "none", resize: "none", padding: 12, fontSize: 12, fontFamily: "monospace" }} />
      ) : (
        <pre style={{ flex: 1, margin: 0, padding: 12, overflow: "auto", fontSize: 12 }}>{JSON.stringify(page, null, 2)}</pre>
      )}
    </div>
  );
}
