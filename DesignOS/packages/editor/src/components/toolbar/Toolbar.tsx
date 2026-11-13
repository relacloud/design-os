import {
  useEditorStore
} from "../../store/editor-store";
import { PublishButton } from "./PublishButton";
import type { PagePublisher } from "../../types/page-publisher";
import type { PageAgent } from "../../types/page-agent";

interface Props {
  title?: string;
  publisher?: PagePublisher;
  pageId?: string;
  expectedRevision?: string;
  agent?: PageAgent;
}

export function Toolbar({
  title = "Design OS",
  publisher,
  pageId,
  expectedRevision,
  agent,
}: Props) {

  const viewport =
    useEditorStore(
      state =>
        state.viewport
    );

  const setViewport =
    useEditorStore(
      state =>
        state.setViewport
    );

  const toggleJsonDrawer =
    useEditorStore(
      state =>
        state.toggleJsonDrawer
    );

  const jsonDrawerOpen = useEditorStore(
    state => state.jsonDrawerOpen
  );

  const toggleHistory = useEditorStore(
    state => state.toggleHistory
  );

  const historyOpen = useEditorStore(
    state => state.historyOpen
  );

  const toggleAssistant = useEditorStore((state) => state.toggleAssistant);
  const assistantOpen = useEditorStore((state) => state.assistantOpen);
  const previewMode = useEditorStore((state) => state.previewMode);
  const togglePreview = useEditorStore((state) => state.togglePreview);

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

  const canUndo =
    useEditorStore(
      state =>
        state.canUndo
    );

  const canRedo =
    useEditorStore(
      state =>
        state.canRedo
    );

  function getButtonStyle(
    active = false
  ): React.CSSProperties {

    return {
      padding:
        "6px 12px",

      border:
        "1px solid #d1d5db",

      borderRadius: 6,

      cursor:
        "pointer",

      background:
        active
          ? "#2563eb"
          : "#ffffff",

      color:
        active
          ? "#ffffff"
          : "#111827",

      fontSize: 12
    };
  }

  return (
    <header
      className="dos-toolbar"
      style={{
        height: 56,

        display: "flex",

        alignItems:
          "center",

        padding:
          "0 16px",

        borderBottom:
          "1px solid #e5e7eb",

        background:
          "#ffffff",

        gap: 16
      }}
    >
      <strong>
        {title}
      </strong>

      <div
        className="dos-toolbar-actions"
        style={{
          marginLeft:
            "auto",

          display: "flex",

          gap: 8
        }}
      >
        <button
          type="button"
          aria-pressed={previewMode}
          aria-label={previewMode ? "Exit preview" : "Preview page"}
          style={getButtonStyle(previewMode)}
          onClick={togglePreview}
        >
          {previewMode ? "Exit Preview" : "Preview"}
        </button>

        {!previewMode && <>
        <button
          type="button"
          aria-pressed={viewport === "desktop"}
          style={getButtonStyle(
            viewport ===
              "desktop"
          )}
          onClick={() =>
            setViewport(
              "desktop"
            )
          }
        >
          Desktop
        </button>

        <button
          type="button"
          aria-pressed={viewport === "tablet"}
          style={getButtonStyle(
            viewport ===
              "tablet"
          )}
          onClick={() =>
            setViewport(
              "tablet"
            )
          }
        >
          Tablet
        </button>

        <button
          type="button"
          aria-pressed={viewport === "mobile"}
          style={getButtonStyle(
            viewport ===
              "mobile"
          )}
          onClick={() =>
            setViewport(
              "mobile"
            )
          }
        >
          Mobile
        </button>

        <div
          style={{
            width: 1,
            background:
              "#e5e7eb",
            margin:
              "0 8px"
          }}
        />

        <button
          onClick={undo}
          disabled={!canUndo}
        >
          Undo
        </button>

        <button
          onClick={redo}
          disabled={!canRedo}
        >
          Redo
        </button>

        <button
          type="button"
          aria-pressed={jsonDrawerOpen}
          style={getButtonStyle(jsonDrawerOpen)}
          onClick={toggleJsonDrawer}
        >
          JSON
        </button>

        {agent && <button
          type="button"
          aria-pressed={assistantOpen}
          style={getButtonStyle(assistantOpen)}
          onClick={toggleAssistant}
        >
          Assistant
        </button>}

        <button
          type="button"
          aria-pressed={historyOpen}
          style={getButtonStyle(historyOpen)}
          onClick={toggleHistory}
        >
          History
        </button>

        {publisher && pageId && (
          <PublishButton
            publisher={publisher}
            pageId={pageId}
            expectedRevision={expectedRevision}
          />
        )}
        </>}
      </div>
    </header>
  );
}
