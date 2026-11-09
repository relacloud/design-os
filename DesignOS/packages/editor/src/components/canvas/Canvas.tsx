import type { ComponentRegistry, PageDocument } from "@designos/core";
import { useEditorStore } from "../../store/editor-store";
import { CanvasDropZone } from "./CanvasDropZone";
import { CanvasRoot } from "./CanvasRoot";
import { CanvasNode } from "./CanvasNode";
import { EmptyCanvas } from "./EmptyCanvas";

interface Props {
  page: PageDocument;
  registry: ComponentRegistry;
  components: Record<string, React.ComponentType<any>>;
}

export function Canvas({ page, registry, components }: Props) {
  const selectedNodeId = useEditorStore((state) => state.selectedNodeId);
  const viewport = useEditorStore((state) => state.viewport);
  const selectNode = useEditorStore((state) => state.selectNode);
  const rootChildren = page.root.children;
  const hasChildren = rootChildren.length > 0 || Object.values(page.root.slots ?? {}).some((children) => children.length > 0);
  const width = viewport === "desktop" ? "100%" : viewport === "tablet" ? "768px" : "375px";

  return (
    <div style={{ display: "flex", justifyContent: "center", padding: 24 }}>
      <div style={{ width, transition: "all 0.2s ease" }}>
        <CanvasDropZone parentId={page.root.id}>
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
              />
            ))}
          </CanvasRoot>
        </CanvasDropZone>
      </div>
    </div>
  );
}
