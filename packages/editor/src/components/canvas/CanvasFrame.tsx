import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useDisablePreviewPointerEvents } from "../dnd/DndProvider";
import { registerPreviewFrameDocument } from "../../utils/preview-frame-registry";

interface Props {
  children: ReactNode;
  syncHostStyles: boolean;
  stylesheets: string[];
  previewStyles?: string;
}

const FRAME_DOCUMENT = `<!doctype html><html><head><meta charset="utf-8"><style id="designos-frame-base">html,body{margin:0;min-width:0;min-height:100%;background:transparent;}#designos-canvas-root{min-height:100%;background:transparent;}</style><style id="designos-frame-scroll">html{height:100%!important;overflow-y:auto!important;}body{height:auto!important;min-height:100%!important;overflow:visible!important;}</style></head><body><div id="designos-canvas-root"></div></body></html>`;

function copyDocumentAttributes(source: Element, target: Element) {
  for (const attribute of Array.from(target.attributes)) target.removeAttribute(attribute.name);
  for (const attribute of Array.from(source.attributes)) {
    if (/^on/i.test(attribute.name)) continue;
    target.setAttribute(attribute.name, attribute.value);
  }
}

function clearDocumentAttributes(target: Element) {
  for (const attribute of Array.from(target.attributes)) target.removeAttribute(attribute.name);
}

function copyStylesheets(source: Document, target: Document, stylesheets: string[], syncHostStyles: boolean) {
  const baseStyle = target.getElementById("designos-frame-base");
  if (!baseStyle || !target.head) return;
  target.head.querySelectorAll("[data-designos-host-style], [data-designos-preview-style]").forEach((element) => element.remove());

  const mirrored = syncHostStyles
    ? Array.from(source.querySelectorAll<HTMLStyleElement | HTMLLinkElement>("style, link[rel~='stylesheet']"))
    : [];
  const copied = mirrored.map((element) => {
    const clone = target.importNode(element, true) as HTMLStyleElement | HTMLLinkElement;
    clone.setAttribute("data-designos-host-style", "true");
    if (clone.tagName === "LINK") {
      (clone as HTMLLinkElement).href = (element as HTMLLinkElement).href;
    }
    return clone;
  });

  const explicit = stylesheets.map((href) => {
    const link = target.createElement("link");
    link.rel = "stylesheet";
    link.href = new URL(href, source.baseURI).href;
    link.setAttribute("data-designos-preview-style", "true");
    return link;
  });

  baseStyle.after(...copied, ...explicit);
  const scrollStyle = target.getElementById("designos-frame-scroll");
  if (scrollStyle) target.head.appendChild(scrollStyle);
}

export function CanvasFrame({ children, syncHostStyles, stylesheets, previewStyles = "" }: Props) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const disablePointerEvents = useDisablePreviewPointerEvents();
  const [mountNode, setMountNode] = useState<HTMLElement | null>(null);
  const handleLoad = useCallback(() => {
    const document = frameRef.current?.contentDocument;
    const root = document?.getElementById("designos-canvas-root");
    if (root) setMountNode(root);
  }, []);
  const stylesheetKey = stylesheets.join("\u0000");
  const stableStylesheets = useMemo(() => stylesheetKey ? stylesheetKey.split("\u0000") : [], [stylesheetKey]);

  useEffect(() => {
    if (!mountNode) return;
    return registerPreviewFrameDocument(mountNode.ownerDocument);
  }, [mountNode]);

  useEffect(() => {
    if (!mountNode) return;
    const frameDocument = mountNode.ownerDocument;
    const hostDocument = document;
    const sync = () => {
      if (syncHostStyles) {
        copyDocumentAttributes(hostDocument.documentElement, frameDocument.documentElement);
        copyDocumentAttributes(hostDocument.body, frameDocument.body);
      } else {
        clearDocumentAttributes(frameDocument.documentElement);
        clearDocumentAttributes(frameDocument.body);
      }
      copyStylesheets(hostDocument, frameDocument, stableStylesheets, syncHostStyles);
      frameDocument.getElementById("designos-live-design")?.remove();
      if (previewStyles) {
        const style = frameDocument.createElement("style");
        style.id = "designos-live-design";
        style.dataset.designosPreviewStyle = "true";
        style.textContent = previewStyles;
        frameDocument.head.appendChild(style);
      }
    };

    sync();
    if (!syncHostStyles) return;

    const observer = new MutationObserver(sync);
    observer.observe(hostDocument.head, { childList: true, subtree: true, attributes: true, characterData: true });
    observer.observe(hostDocument.documentElement, { attributes: true });
    observer.observe(hostDocument.body, { attributes: true });
    return () => observer.disconnect();
  }, [mountNode, syncHostStyles, stableStylesheets, previewStyles]);

  return (
    <iframe
      ref={frameRef}
      title="DesignOS page preview"
      aria-label="DesignOS page preview"
      data-designos-preview-frame="true"
      srcDoc={FRAME_DOCUMENT}
      onLoad={handleLoad}
      style={{
        display: "block",
        width: "100%",
        height: "calc(100vh - 104px)",
        minHeight: 500,
        border: 0,
        background: "transparent",
        pointerEvents: disablePointerEvents ? "none" : "auto",
      }}
    >
      {mountNode ? createPortal(children, mountNode) : null}
    </iframe>
  );
}
