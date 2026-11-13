import type { ComponentRegistry, PageDocument } from "@designos/core";
import type { EditorPreviewOptions } from "../../types/editor-preview";
import { useEditorStore } from "../../store/editor-store";
import { CanvasDropZone } from "./CanvasDropZone";
import { CanvasRoot } from "./CanvasRoot";
import { CanvasNode } from "./CanvasNode";
import { CanvasFrame } from "./CanvasFrame";
import { EmptyCanvas } from "./EmptyCanvas";

interface Props {
  page: PageDocument;
  registry: ComponentRegistry;
  components: Record<string, React.ComponentType<any>>;
  preview?: EditorPreviewOptions;
  previewMode?: boolean;
}

const EMPTY_STYLESHEETS: string[] = [];

export function Canvas({ page, registry, components, preview, previewMode = false }: Props) {
  const selectedNodeId = useEditorStore((state) => state.selectedNodeId);
  const viewport = useEditorStore((state) => state.viewport);
  const selectNode = useEditorStore((state) => state.selectNode);
  const rootChildren = page.root.children;
  const hasChildren = rootChildren.length > 0 || Object.values(page.root.slots ?? {}).some((children) => children.length > 0);
  const width = viewport === "desktop" ? "100%" : viewport === "tablet" ? "768px" : "375px";
  const canvasContent = (
    <CanvasDropZone parentId={page.root.id} enabled={!previewMode}>
      <CanvasRoot>
        {!hasChildren && <EmptyCanvas />}
        {rootChildren.map((node) => (
          <CanvasNode
            key={node.id}
            node={node}
            registry={registry}
            components={components}
            selectedNodeId={selectedNodeId}
            onSelect={selectNode}
            preview={previewMode}
          />
        ))}
      </CanvasRoot>
    </CanvasDropZone>
  );

  return (
    <div style={{ display: "flex", justifyContent: "center", padding: 24 }}>
      <div style={{ width, transition: "all 0.2s ease" }}>
        {preview?.mode === "inline" ? canvasContent : (
          <CanvasFrame
            syncHostStyles={preview?.syncHostStyles ?? true}
            stylesheets={preview?.stylesheets ?? EMPTY_STYLESHEETS}
          >
            {canvasContent}
          </CanvasFrame>
        )}
      </div>
    </div>
  );
}
