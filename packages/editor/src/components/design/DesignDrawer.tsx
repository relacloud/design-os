import { useEffect, useRef, useState } from "react";
import type { DesignDocument } from "@designos/core";
import type { EditorDesignOptions } from "../../types/editor-design";
import { KitDesignPanel } from "./KitDesignPanel";

interface Props {
  design: EditorDesignOptions;
  value: DesignDocument;
  onChange(value: DesignDocument): void;
  open: boolean;
  onClose(): void;
}

export function DesignDrawer({ design, value, onChange, open, onClose }: Props) {
  const panelRef = useRef<HTMLElement>(null);
  const [revision, setRevision] = useState(design.expectedRevision);
  const [publishing, setPublishing] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    const onMouseDown = (event: MouseEvent) => {
      if (panelRef.current && !event.composedPath().includes(panelRef.current)) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const timeout = window.setTimeout(() => window.addEventListener("mousedown", onMouseDown), 0);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(timeout);
      window.removeEventListener("mousedown", onMouseDown);
    };
  }, [open, onClose]);

  async function publish() {
    if (publishing) return;
    setPublishing(true);
    setStatus("");
    try {
      const result = await design.publisher.publish({
        design: structuredClone(value),
        siteId: design.siteId,
        expectedRevision: revision,
      });
      if (!result || typeof result.revision !== "string" || result.revision.length === 0) {
        throw new Error("The design publisher did not return a valid revision.");
      }
      setRevision(result.revision);
      setStatus("Design published.");
    } catch (error) {
      setStatus(`Publish failed: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setPublishing(false);
    }
  }

  return (
    <aside
      ref={panelRef}
      aria-label="Site design"
      aria-hidden={!open}
      className={`dos-design-drawer ${open ? "is-open" : ""}`}
    >
      <div className="dos-design-header">
        <div>
          <strong>Site Design</strong>
          <span>Shared design settings</span>
        </div>
        <button type="button" onClick={onClose} aria-label="Close site design">×</button>
      </div>
      <div className="dos-design-content">
        {design.manifest !== undefined ? (
          <KitDesignPanel
            manifest={design.manifest}
            kitId={design.kitId}
            value={value}
            onChange={(next) => { onChange(next); setStatus(""); }}
          />
        ) : (
          <design.Panel
            value={value}
            onChange={(next) => { onChange(next); setStatus(""); }}
          />
        )}
      </div>
      <div className="dos-design-footer">
        <small>Changes update the preview immediately. They are not saved until you publish design.</small>
        {status && <div role="status" aria-live="polite">{status}</div>}
        <button type="button" className="dos-primary-button" onClick={() => void publish()} disabled={publishing} aria-busy={publishing}>
          {publishing ? "Publishing design…" : "Publish Design"}
        </button>
      </div>
    </aside>
  );
}
