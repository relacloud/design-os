import { useEffect, useRef } from "react";
import { useEditorStore } from "../../store/editor-store";

function formatTime(timestamp: number): string {
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (seconds < 10) return "Just now";
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
}

export function HistoryDrawer() {
  const historyOpen = useEditorStore((state) => state.historyOpen);
  const toggleHistory = useEditorStore((state) => state.toggleHistory);
  const past = useEditorStore((state) => state.past);
  const jumpToHistory = useEditorStore((state) => state.jumpToHistory);
  const panelRef = useRef<HTMLDivElement>(null);
  const entries = [...past].reverse();

  useEffect(() => {
    if (!historyOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        toggleHistory();
      }
    };
    const handleMouseDown = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) toggleHistory();
    };
    window.addEventListener("keydown", handleKeyDown);
    const timeout = window.setTimeout(() => window.addEventListener("mousedown", handleMouseDown), 0);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(timeout);
      window.removeEventListener("mousedown", handleMouseDown);
    };
  }, [historyOpen, toggleHistory]);

  return (
    <aside
      ref={panelRef}
      aria-label="Version history"
      className={`dos-history-drawer ${historyOpen ? "is-open" : ""}`}
      aria-hidden={!historyOpen}
    >
      <div className="dos-history-header">
        <div>
          <strong>Version History</strong>
          <span>{entries.length} changes</span>
        </div>
        <button type="button" onClick={toggleHistory} aria-label="Close version history">×</button>
      </div>
      <div className="dos-history-list">
        <div className="dos-history-entry dos-history-current">
          <div><span>Current</span><span className="dos-history-badge">latest</span></div>
          <div>Current state</div>
        </div>
        {entries.map((entry) => (
          <button
            type="button"
            className="dos-history-entry dos-history-snapshot"
            key={entry.id}
            onClick={() => jumpToHistory(entry.id)}
          >
            <span className="dos-history-entry-meta">
              <span>{formatTime(entry.timestamp)}</span>
              <span className="dos-history-badge">{entry.source ?? "manual"}</span>
            </span>
            <span>{entry.label}</span>
          </button>
        ))}
        {entries.length === 0 && <div className="dos-history-empty">No history yet. Make a change to see it here.</div>}
      </div>
    </aside>
  );
}
