import { useCallback, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

const EDITOR_BASE_STYLES = `
:host {
  all: initial !important;
  --dos-bg-0: #09090b;
  --dos-bg-1: #0f0f12;
  --dos-bg-2: #18181b;
  --dos-bg-3: #1e1e23;
  --dos-bg-4: #27272a;
  --dos-border: #2a2a2f;
  --dos-border-hover: #3a3a3f;
  --dos-text-0: #fafafa;
  --dos-text-1: #a1a1aa;
  --dos-text-2: #71717a;
  --dos-green: #22c55e;
  --dos-green-glow: rgba(34, 197, 94, 0.12);
  display: block !important;
  width: 100% !important;
  min-height: 100vh !important;
  color: var(--dos-text-0) !important;
  background: var(--dos-bg-0) !important;
  color-scheme: dark;
  font-family: "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
  font-size: 14px !important;
  line-height: 1.45 !important;
  position: relative !important;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
:host *, :host *::before, :host *::after { box-sizing: border-box; }
:host * { font-family: inherit; border-color: var(--dos-border) !important; }
:host header {
  position: relative; z-index: 2; min-height: 56px; height: 56px !important;
  padding: 0 16px !important; gap: 16px !important; color: var(--dos-text-0) !important;
  background: rgba(15, 15, 18, 0.96) !important; border-bottom: 1px solid var(--dos-border) !important;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.02);
}
:host header > strong { color: var(--dos-text-0); font-size: 14px; font-weight: 650; letter-spacing: -0.02em; white-space: nowrap; }
:host aside { color: var(--dos-text-0) !important; background: var(--dos-bg-1) !important; }
:host main { min-width: 0; color: var(--dos-text-0) !important; background: var(--dos-bg-0) !important; }
:host h3 { color: var(--dos-text-0) !important; font-size: 13px !important; font-weight: 650 !important; letter-spacing: 0.01em; }
:host h4 { color: var(--dos-text-0) !important; font-size: 12px; font-weight: 650; }
:host small, :host [data-muted="true"] { color: var(--dos-text-2) !important; }
:host label { color: var(--dos-text-1) !important; }
:host button {
  min-height: 30px; padding: 6px 10px !important; border: 1px solid var(--dos-border) !important;
  border-radius: 8px !important; color: var(--dos-text-1) !important; background: var(--dos-bg-2) !important;
  font-size: 12px !important; font-weight: 550; line-height: 1.2; cursor: pointer;
  transition: color 140ms ease, background-color 140ms ease, border-color 140ms ease, box-shadow 140ms ease, transform 140ms ease;
}
:host button:hover:not(:disabled) { color: var(--dos-text-0) !important; background: var(--dos-bg-4) !important; border-color: var(--dos-border-hover) !important; }
:host button:active:not(:disabled) { transform: translateY(1px); }
:host button:disabled { cursor: not-allowed; opacity: 0.45; }
:host button[aria-pressed="true"] { color: #d9fbe5 !important; background: var(--dos-green-glow) !important; border-color: rgba(34, 197, 94, 0.42) !important; }
:host button.dos-primary-button { color: #06130a !important; background: var(--dos-green) !important; border-color: var(--dos-green) !important; font-weight: 700; }
:host button.dos-primary-button:hover:not(:disabled) { color: #041008 !important; background: #4ade80 !important; border-color: #4ade80 !important; box-shadow: 0 0 16px rgba(34, 197, 94, 0.16); }
:host button.dos-component-item { display: block; min-height: 0; padding: 11px 12px !important; color: var(--dos-text-0) !important; background: var(--dos-bg-1) !important; text-align: left !important; }
:host button.dos-component-item > div { font-size: 12px; font-weight: 600; }
:host button.dos-component-item > small { display: block; margin-top: 3px; font-size: 10px; }
:host .dos-layer-row { color: var(--dos-text-1); transition: background-color 140ms ease, color 140ms ease; }
:host .dos-layer-row:hover { background: var(--dos-bg-2) !important; }
:host .dos-layer-row.is-selected { color: #d9fbe5 !important; background: var(--dos-green-glow) !important; box-shadow: inset 2px 0 var(--dos-green); }
:host input:not([type="checkbox"]):not([type="radio"]):not([type="color"]), :host select, :host textarea {
  width: 100%; min-width: 0; padding: 8px 10px !important; color: var(--dos-text-0) !important;
  background: var(--dos-bg-0) !important; border: 1px solid var(--dos-border) !important;
  border-radius: 8px !important; font-size: 12px !important; line-height: 1.45;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.18);
}
:host input::placeholder, :host textarea::placeholder { color: var(--dos-text-2) !important; }
:host input:focus, :host select:focus, :host textarea:focus { outline: 2px solid rgba(34, 197, 94, 0.72) !important; outline-offset: 1px; border-color: var(--dos-green) !important; }
:host input[type="checkbox"], :host input[type="radio"] { accent-color: var(--dos-green); }
:host input[type="color"] { width: 40px; height: 32px; padding: 3px; border: 1px solid var(--dos-border) !important; border-radius: 8px; background: var(--dos-bg-0); }
:host a { color: var(--dos-green) !important; text-underline-offset: 3px; }
:host a:hover { color: #4ade80 !important; }
:host [role="alert"] { color: #fecaca !important; background: rgba(127, 29, 29, 0.28) !important; border-color: rgba(239, 68, 68, 0.32) !important; }
:host .dos-editor-layout { min-width: 0; }
:host .dos-sidebar { flex: 0 0 280px; min-width: 0; }
:host .dos-sidebar-tabs { flex: 0 0 auto; border-bottom: 1px solid var(--dos-border) !important; }
:host .dos-sidebar-tabs button { min-height: 42px; border: 0 !important; border-radius: 0 !important; background: transparent !important; }
:host .dos-sidebar-tabs button[aria-pressed="true"] { color: var(--dos-green) !important; background: rgba(34, 197, 94, 0.06) !important; box-shadow: inset 0 -2px var(--dos-green); }
:host .dos-sidebar-content { min-height: 0; }
:host .dos-inspector { flex: 0 0 320px; min-width: 0; }
:host .dos-toolbar-actions { min-width: 0; flex-wrap: wrap; align-items: center; }
:host .dos-property-section { border-color: var(--dos-border) !important; }
:host .dos-json-drawer { color: var(--dos-text-0) !important; background: var(--dos-bg-1) !important; border-top: 1px solid var(--dos-border) !important; }
:host .dos-json-drawer > div:first-child { background: var(--dos-bg-1) !important; border-bottom: 1px solid var(--dos-border) !important; }
:host .dos-json-drawer textarea, :host .dos-json-drawer pre { color: #d4d4d8 !important; background: #09090b !important; font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace !important; font-size: 11px !important; }
 :host .dos-assistant-drawer { position: absolute; top: 56px; right: 0; bottom: 0; z-index: 6; width: min(380px, 100%); display: flex; flex-direction: column; color: var(--dos-text-0) !important; background: var(--dos-bg-1) !important; border-left: 1px solid var(--dos-border) !important; box-shadow: -10px 0 30px rgba(0, 0, 0, 0.24); transform: translateX(100%); transition: transform 180ms ease; pointer-events: none; }
:host .dos-assistant-drawer.is-open { transform: translateX(0); pointer-events: auto; }
:host .dos-assistant-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-bottom: 1px solid var(--dos-border) !important; }
:host .dos-assistant-header > div { display: flex; flex-direction: column; gap: 2px; }
:host .dos-assistant-header strong { font-size: 13px; }
:host .dos-assistant-header span { color: var(--dos-text-2); font-size: 10px; }
:host .dos-assistant-header button { min-height: 28px; width: 28px; padding: 0 !important; font-size: 18px !important; line-height: 1; }
:host .dos-assistant-messages { flex: 1; overflow: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; }
:host .dos-assistant-empty { margin: auto 8px; color: var(--dos-text-2); font-size: 12px; line-height: 1.6; text-align: center; }
:host .dos-assistant-message { max-width: 92%; padding: 9px 10px; border-radius: 9px; white-space: pre-wrap; font-size: 12px; line-height: 1.5; }
:host .dos-assistant-message.user { align-self: flex-end; background: var(--dos-bg-3); color: var(--dos-text-0); }
:host .dos-assistant-message.agent { align-self: flex-start; background: var(--dos-green-glow); color: var(--dos-text-0); border: 1px solid rgba(34, 197, 94, 0.14); }
:host .dos-assistant-input { padding: 10px; border-top: 1px solid var(--dos-border) !important; display: flex; flex-direction: column; gap: 8px; }
:host .dos-assistant-input textarea { min-height: 72px; resize: vertical; }
:host .dos-history-drawer { position: absolute; top: 56px; right: 0; bottom: 0; z-index: 5; width: min(340px, 100%); display: flex; flex-direction: column; color: var(--dos-text-0) !important; background: var(--dos-bg-1) !important; border-left: 1px solid var(--dos-border) !important; box-shadow: -10px 0 30px rgba(0, 0, 0, 0.22); transform: translateX(100%); transition: transform 180ms ease; pointer-events: none; }
:host .dos-history-drawer.is-open { transform: translateX(0); pointer-events: auto; }
:host .dos-history-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-bottom: 1px solid var(--dos-border) !important; }
:host .dos-history-header > div { display: flex; align-items: baseline; gap: 8px; }
:host .dos-history-header strong { font-size: 13px; }
:host .dos-history-header span { color: var(--dos-text-2); font-size: 10px; }
:host .dos-history-header button { min-height: 28px; width: 28px; padding: 0 !important; font-size: 18px !important; line-height: 1; }
:host .dos-history-list { flex: 1; overflow: auto; padding: 8px; }
:host .dos-history-entry { display: block; width: 100%; margin-bottom: 3px; padding: 11px 12px !important; text-align: left; border: 1px solid transparent !important; border-radius: 8px !important; color: var(--dos-text-1) !important; background: transparent !important; }
:host .dos-history-entry:hover:not(:disabled) { background: var(--dos-bg-3) !important; border-color: var(--dos-border) !important; }
:host .dos-history-current { color: var(--dos-text-0) !important; background: var(--dos-green-glow) !important; }
:host .dos-history-entry-meta, :host .dos-history-current > div:first-child { display: flex; align-items: center; gap: 6px; margin-bottom: 4px; color: var(--dos-text-2); font-size: 10px; }
:host .dos-history-entry-meta + span, :host .dos-history-current > div:last-child { font-size: 12px; }
:host .dos-history-badge { display: inline-flex; padding: 2px 6px; border-radius: 999px; color: var(--dos-green) !important; background: rgba(34, 197, 94, 0.1) !important; font-size: 9px !important; font-weight: 700; }
:host .dos-history-empty { padding: 18px 8px; color: var(--dos-text-2); text-align: center; font-size: 11px; }
:host ::-webkit-scrollbar { width: 6px; height: 6px; }
:host ::-webkit-scrollbar-track { background: transparent; }
:host ::-webkit-scrollbar-thumb { background: #27272a; border-radius: 4px; }
:host ::-webkit-scrollbar-thumb:hover { background: #3a3a3f; }
:host button:focus-visible, :host a:focus-visible, :host input:focus-visible, :host select:focus-visible, :host textarea:focus-visible { outline: 2px solid var(--dos-green) !important; outline-offset: 2px; }
@media (max-width: 1024px) {
  :host .dos-sidebar { flex-basis: 230px; }
  :host .dos-inspector { flex-basis: 270px; }
}
@media (max-width: 760px) {
  :host header { height: auto !important; min-height: 56px; padding: 8px 10px !important; gap: 8px !important; flex-wrap: wrap; }
  :host .dos-toolbar-actions { width: 100%; margin-left: 0 !important; justify-content: flex-start; gap: 6px !important; }
  :host .dos-toolbar-actions button { min-height: 32px; padding: 6px 8px !important; }
  :host .dos-editor-layout { height: auto !important; min-height: calc(100vh - 56px); flex-direction: column; overflow: visible; }
  :host .dos-sidebar { width: 100% !important; height: 260px !important; flex: 0 0 260px; border-right: 0 !important; border-bottom: 1px solid var(--dos-border) !important; }
  :host .dos-sidebar-content { overflow: auto; }
  :host main.dos-main { width: 100%; height: min(58vh, 520px) !important; min-height: 300px; flex: 0 0 auto !important; border-bottom: 1px solid var(--dos-border); }
  :host .dos-inspector { width: 100% !important; min-height: 320px; max-height: 55vh; flex: 0 0 auto; border-left: 0 !important; border-top: 1px solid var(--dos-border); }
}
`;

interface Props {
  children: ReactNode;
}

export function EditorStyleBoundary({ children }: Props) {
  const [shadowRoot, setShadowRoot] = useState<ShadowRoot | null>(null);
  const attachShadowRoot = useCallback((host: HTMLDivElement | null) => {
    if (!host) return;
    const root = host.shadowRoot ?? host.attachShadow({ mode: "open" });
    if (!root.querySelector("style[data-designos-editor-baseline]")) {
      const style = host.ownerDocument.createElement("style");
      style.dataset.designosEditorBaseline = "true";
      style.textContent = EDITOR_BASE_STYLES;
      root.appendChild(style);
    }
    setShadowRoot(root);
  }, []);

  return (
    <div ref={attachShadowRoot} data-designos-editor-host="true">
      {shadowRoot ? createPortal(children, shadowRoot) : null}
    </div>
  );
}
