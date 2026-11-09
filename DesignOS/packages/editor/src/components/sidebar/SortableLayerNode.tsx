import { CSS } from "@dnd-kit/utilities";
import { useSortable } from "@dnd-kit/sortable";
import type { ComponentRegistry, PageNode } from "@designos/core";
import { useEditorStore } from "../../store/editor-store";
import { SlotDropTarget } from "../dnd/SlotDropTarget";
import { LayerTreeNode } from "./LayerTreeNode";

interface Props {
  node: PageNode;
  registry: ComponentRegistry;
  parentId: string;
  index: number;
}

export function SortableLayerNode({ node, registry, parentId, index }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: node.id,
    data: { kind: "node", nodeId: node.id, parentId, index },
  });
  const selectedNodeId = useEditorStore((state) => state.selectedNodeId);
  const selectNode = useEditorStore((state) => state.selectNode);
  const duplicateNode = useEditorStore((state) => state.duplicateNode);
  const removeNode = useEditorStore((state) => state.removeNode);

  return (
    <div>
      <div
        ref={setNodeRef}
        className={`dos-layer-row${selectedNodeId === node.id ? " is-selected" : ""}`}
        onClick={() => selectNode(node.id)}
        style={{ transform: CSS.Transform.toString(transform), transition, display: "flex", alignItems: "center", gap: 8, padding: 8, marginBottom: 4, borderRadius: 6, cursor: "grab", background: selectedNodeId === node.id ? "#eef2ff" : "#ffffff", border: "1px solid #e5e7eb" }}
      >
        <button type="button" aria-label={`Drag ${node.type}`} {...attributes} {...listeners} onClick={(event) => event.stopPropagation()}>⋮⋮</button>
        <div style={{ flex: 1 }}>{node.meta?.label ?? node.type}</div>
        <button type="button" aria-label={`Duplicate ${node.type}`} onClick={(event) => { event.stopPropagation(); duplicateNode(node.id); }}>+</button>
        <button type="button" aria-label={`Delete ${node.type}`} onClick={(event) => { event.stopPropagation(); removeNode(node.id); }}>×</button>
      </div>
      {node.children.map((child, childIndex) => (
        <LayerTreeNode key={child.id} node={child} registry={registry} depth={1} parentId={node.id} index={childIndex} siblingCount={node.children.length} />
      ))}
      {[...new Set([
        ...(registry.get(node.type)?.slots ?? []).map((slot) => slot.name),
        ...Object.keys(node.slots ?? {}),
      ])].map((name) => {
        const children = node.slots?.[name] ?? [];
        const label = registry.get(node.type)?.slots?.find((slot) => slot.name === name)?.label ?? name;
        return (
          <div key={name}>
            <SlotDropTarget parentId={node.id} slotName={name} label={label} count={children.length} compact />
            {children.map((child, childIndex) => (
              <LayerTreeNode key={child.id} node={child} registry={registry} depth={1} parentId={node.id} slotName={name} index={childIndex} siblingCount={children.length} />
            ))}
          </div>
        );
      })}
    </div>
  );
}
