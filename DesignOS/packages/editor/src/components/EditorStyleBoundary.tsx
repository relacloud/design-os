import { useCallback, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

const EDITOR_BASE_STYLES = `
:host {
  all: initial !important;
  display: block !important;
  width: 100% !important;
  min-height: 100vh !important;
  color: #111827 !important;
  font-family: Arial, Helvetica, sans-serif !important;
  font-size: 16px !important;
  line-height: normal !important;
}
*, *::before, *::after { box-sizing: border-box; }
button, input, select, textarea { font: inherit; color: inherit; }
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
