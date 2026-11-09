export type EditorMobilePanel = "structure" | "canvas" | "properties";

interface Props {
  sidebar: React.ReactNode;
  canvas: React.ReactNode;
  inspector: React.ReactNode;
  mobilePanel: EditorMobilePanel;
}

export function EditorLayout({ sidebar, canvas, inspector, mobilePanel }: Props) {
  return (
    <div className="dos-editor-layout" data-mobile-panel={mobilePanel}>
      {sidebar}
      {canvas}
      {inspector}
    </div>
  );
}
