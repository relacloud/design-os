import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { ComponentRegistry } from "@designos/core";
import { useEditorStore } from "../../store/editor-store";
import { SortableLayerNode } from "./SortableLayerNode";

interface Props {
  registry: ComponentRegistry;
}

export function LayersPanel({ registry }: Props) {
  const page = useEditorStore((state) => state.page);
  const nodes = page.root.children;

  return (
    <div className="dos-layers-panel" style={{ padding: 12 }}>
      <h3>Layers</h3>
      <SortableContext items={nodes.map((node) => node.id)} strategy={verticalListSortingStrategy}>
        {nodes.map((node, index) => (
          <SortableLayerNode key={node.id} node={node} registry={registry} parentId={page.root.id} index={index} />
        ))}
      </SortableContext>
      {nodes.length === 0 && <div>No layers</div>}
    </div>
  );
}
