import { useDraggable } from "@dnd-kit/core";
import type { ComponentManifest } from "@designos/core";

interface Props {
  manifest: ComponentManifest;
  onAdd(): void;
}

export function ComponentItem({ manifest, onAdd }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `component:${manifest.type}`,
    data: { kind: "component", componentType: manifest.type },
  });

  return (
    <button
      ref={setNodeRef}
      className="dos-component-item"
      {...attributes}
      {...listeners}
      onClick={onAdd}
      style={{
        width: "100%",
        textAlign: "left",
        padding: 12,
        marginBottom: 8,
        border: "1px solid #e5e7eb",
        borderRadius: 6,
        background: "#ffffff",
        cursor: isDragging ? "grabbing" : "grab",
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
        opacity: isDragging ? 0.6 : 1,
      }}
    >
      <div>{manifest.displayName}</div>
      {manifest.category && <small>{manifest.category}</small>}
    </button>
  );
}
