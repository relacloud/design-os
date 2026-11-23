import { useDraggable } from "@dnd-kit/core";
import type { ComponentRegistry, PageNode } from "@designos/core";
import { useEditorStore } from "../../store/editor-store";
import { SlotDropTarget } from "../dnd/SlotDropTarget";

interface Props {
  node: PageNode;
  registry: ComponentRegistry;
  depth?: number;
  parentId?: string;
  slotName?: string;
  index?: number;
  siblingCount?: number;
}

export function LayerTreeNode({ node, registry, depth = 0, parentId, slotName, index, siblingCount }: Props) {
  const { attributes, listeners, setNodeRef } = useDraggable({
    id: `layer:${node.id}`,
    data: { kind: "node", nodeId: node.id, parentId, slotName, index },
  });
  const page = useEditorStore((state) => state.page);
  const selectedNodeId = useEditorStore((state) => state.selectedNodeId);
  const selectNode = useEditorStore((state) => state.selectNode);
  const duplicateNode = useEditorStore((state) => state.duplicateNode);
  const removeNode = useEditorStore((state) => state.removeNode);
  const reorderNode = useEditorStore((state) => state.reorderNode);
  const parent = parentId ? findNodeById(page.root, parentId) : undefined;
  const slot = parent && slotName ? registry.get(parent.type)?.slots?.find((item) => item.name === slotName) : undefined;
  const atSlotCapacity = slot?.maxChildren !== undefined && (parent?.slots?.[slotName!] ?? []).length >= slot.maxChildren;
  const atSlotMinimum = slot?.minChildren !== undefined && (parent?.slots?.[slotName!] ?? []).length <= slot.minChildren;
  const selected = selectedNodeId === node.id;

  return (
    <div>
      <div
        ref={setNodeRef}
        className={`dos-layer-row${selected ? " is-selected" : ""}`}
        onClick={() => selectNode(node.id)}
        style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 8px", paddingLeft: 12 + depth * 18, marginBottom: 2, borderRadius: 6, cursor: "grab", background: selected ? "#eef2ff" : "transparent" }}
      >
        <button type="button" aria-label={`Drag ${node.type}`} {...attributes} {...listeners} onClick={(event) => event.stopPropagation()}>⋮⋮</button>
        <span style={{ flex: 1, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis" }}>{node.meta?.label ?? node.type}</span>
        {parentId && index !== undefined && (
          <>
            <button type="button" aria-label={`Move ${node.type} up`} disabled={index === 0} onClick={(event) => { event.stopPropagation(); reorderNode(parentId, index, index - 1, slotName); }}>↑</button>
            <button type="button" aria-label={`Move ${node.type} down`} disabled={index === (siblingCount ?? 0) - 1} onClick={(event) => { event.stopPropagation(); reorderNode(parentId, index, index + 1, slotName); }}>↓</button>
          </>
        )}
        <button type="button" title="Duplicate" aria-label={`Duplicate ${node.type}`} disabled={atSlotCapacity} onClick={(event) => { event.stopPropagation(); duplicateNode(node.id); }}>+</button>
        <button type="button" title="Delete" aria-label={`Delete ${node.type}`} disabled={atSlotMinimum} onClick={(event) => { event.stopPropagation(); removeNode(node.id); }}>×</button>
      </div>

      {node.children.map((child, childIndex) => (
        <LayerTreeNode key={child.id} node={child} registry={registry} depth={depth + 1} parentId={node.id} index={childIndex} siblingCount={node.children.length} />
      ))}
      {[...new Set([
        ...(registry.get(node.type)?.slots ?? []).map((item) => item.name),
        ...Object.keys(node.slots ?? {}),
      ])].map((name) => {
        const children = node.slots?.[name] ?? [];
        const descriptor = registry.get(node.type)?.slots?.find((item) => item.name === name);
        const label = descriptor?.label ?? name;
        return (
          <div key={name}>
            <SlotDropTarget parentId={node.id} slotName={name} label={label} count={children.length} compact />
            {children.map((child, childIndex) => (
              <LayerTreeNode key={child.id} node={child} registry={registry} depth={depth + 1} parentId={node.id} slotName={name} index={childIndex} siblingCount={children.length} />
            ))}
          </div>
        );
      })}
    </div>
  );
}

function findNodeById(root: PageNode, id: string): PageNode | undefined {
  if (root.id === id) return root;
  for (const child of root.children) {
    const found = findNodeById(child, id);
    if (found) return found;
  }
  for (const children of Object.values(root.slots ?? {})) {
    for (const child of children) {
      const found = findNodeById(child, id);
      if (found) return found;
    }
  }
  return undefined;
}
