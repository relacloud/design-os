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
