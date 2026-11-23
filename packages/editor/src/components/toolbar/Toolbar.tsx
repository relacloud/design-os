import { useEditorStore } from "../../store/editor-store";
import { EditorIcon } from "../EditorIcon";
import { PublishButton } from "./PublishButton";
import type { PagePublisher } from "../../types/page-publisher";
import type { PageAgent } from "../../types/page-agent";
import type { EditorAppearance } from "../../types/editor-appearance";

interface Props {
  title?: string;
  publisher?: PagePublisher;
  pageId?: string;
  expectedRevision?: string;
  agent?: PageAgent;
  hasDesign?: boolean;
  appearance?: EditorAppearance;
  onToggleAppearance?(): void;
}

export function Toolbar({ title = "DesignOS", publisher, pageId, expectedRevision, agent, hasDesign = false, appearance = "dark", onToggleAppearance = () => {} }: Props) {
  const viewport = useEditorStore((state) => state.viewport);
  const setViewport = useEditorStore((state) => state.setViewport);
  const toggleJsonDrawer = useEditorStore((state) => state.toggleJsonDrawer);
  const jsonDrawerOpen = useEditorStore((state) => state.jsonDrawerOpen);
  const toggleHistory = useEditorStore((state) => state.toggleHistory);
  const historyOpen = useEditorStore((state) => state.historyOpen);
  const toggleAssistant = useEditorStore((state) => state.toggleAssistant);
  const assistantOpen = useEditorStore((state) => state.assistantOpen);
  const previewMode = useEditorStore((state) => state.previewMode);
  const togglePreview = useEditorStore((state) => state.togglePreview);
  const designOpen = useEditorStore((state) => state.designOpen);
  const toggleDesign = useEditorStore((state) => state.toggleDesign);
  const undo = useEditorStore((state) => state.undo);
  const redo = useEditorStore((state) => state.redo);
  const canUndo = useEditorStore((state) => state.canUndo);
  const canRedo = useEditorStore((state) => state.canRedo);

  const buttonClass = (active = false) => `dos-toolbar-button${active ? " is-active" : ""}`;

  return (
    <header className="dos-toolbar">
      <div className="dos-toolbar-brand">
        <span className="dos-brand-mark"><EditorIcon name="design" size={17} /></span>
        <strong>{title}</strong>
      </div>

      <div className="dos-toolbar-actions" aria-label="Editor actions">
        <div className="dos-toolbar-group">
          <button type="button" className={buttonClass(previewMode)} aria-pressed={previewMode} aria-label={previewMode ? "Exit preview" : "Preview page"} title={previewMode ? "Exit preview" : "Preview page"} onClick={togglePreview}>
            <EditorIcon name={previewMode ? "exitPreview" : "preview"} /><span className="dos-toolbar-label">{previewMode ? "Exit preview" : "Preview"}</span>
          </button>
          <button type="button" className={buttonClass(appearance === "light")} aria-pressed={appearance === "light"} aria-label={appearance === "dark" ? "Switch to light mode" : "Switch to dark mode"} title={appearance === "dark" ? "Light editor" : "Dark editor"} onClick={onToggleAppearance}>
            <EditorIcon name={appearance === "dark" ? "sun" : "moon"} /><span className="dos-toolbar-label">{appearance === "dark" ? "Light" : "Dark"}</span>
          </button>
          {!previewMode && hasDesign && (
            <button type="button" className={buttonClass(designOpen)} aria-label="Design" aria-pressed={designOpen} title="Site design" onClick={toggleDesign}>
              <EditorIcon name="design" /><span className="dos-toolbar-label">Design</span>
            </button>
          )}
        </div>

        {!previewMode && <>
          <div className="dos-toolbar-group dos-viewport-group" role="group" aria-label="Preview viewport">
            <button type="button" className={buttonClass(viewport === "desktop")} aria-pressed={viewport === "desktop"} aria-label="Desktop viewport" title="Desktop viewport" onClick={() => setViewport("desktop")}>
              <EditorIcon name="desktop" /><span className="dos-toolbar-label">Desktop</span>
            </button>
            <button type="button" className={buttonClass(viewport === "tablet")} aria-pressed={viewport === "tablet"} aria-label="Tablet viewport" title="Tablet viewport" onClick={() => setViewport("tablet")}>
              <EditorIcon name="tablet" /><span className="dos-toolbar-label">Tablet</span>
            </button>
            <button type="button" className={buttonClass(viewport === "mobile")} aria-pressed={viewport === "mobile"} aria-label="Mobile viewport" title="Mobile viewport" onClick={() => setViewport("mobile")}>
              <EditorIcon name="mobile" /><span className="dos-toolbar-label">Mobile</span>
            </button>
          </div>

          <div className="dos-toolbar-group">
            <button type="button" className={buttonClass()} aria-label="Undo" title="Undo" onClick={undo} disabled={!canUndo}>
              <EditorIcon name="undo" /><span className="dos-toolbar-label">Undo</span>
            </button>
            <button type="button" className={buttonClass()} aria-label="Redo" title="Redo" onClick={redo} disabled={!canRedo}>
              <EditorIcon name="redo" /><span className="dos-toolbar-label">Redo</span>
            </button>
          </div>

          <div className="dos-toolbar-group">
            <button type="button" className={buttonClass(jsonDrawerOpen)} aria-label="Page JSON" aria-pressed={jsonDrawerOpen} title="Page JSON" onClick={toggleJsonDrawer}>
              <EditorIcon name="json" /><span className="dos-toolbar-label">JSON</span>
            </button>
            {agent && <button type="button" className={buttonClass(assistantOpen)} aria-label="Assistant" aria-pressed={assistantOpen} title="Assistant" onClick={toggleAssistant}>
              <EditorIcon name="assistant" /><span className="dos-toolbar-label">Assistant</span>
            </button>}
            <button type="button" className={buttonClass(historyOpen)} aria-label="Version history" aria-pressed={historyOpen} title="Version history" onClick={toggleHistory}>
              <EditorIcon name="history" /><span className="dos-toolbar-label">History</span>
            </button>
          </div>

          {publisher && pageId && <PublishButton publisher={publisher} pageId={pageId} expectedRevision={expectedRevision} />}
        </>}
      </div>
    </header>
  );
}
