import { useDroppable } from "@dnd-kit/core";

interface Props {
  parentId: string;
  slotName: string;
  label: string;
  count: number;
  compact?: boolean;
}

export function slotDropId(parentId: string, slotName: string): string {
  return `slot:${encodeURIComponent(parentId)}:${encodeURIComponent(slotName)}`;
}

export function SlotDropTarget({ parentId, slotName, label, count, compact = false }: Props) {
  const { setNodeRef, isOver } = useDroppable({
    id: slotDropId(parentId, slotName),
    data: { kind: "slot", parentId, slotName },
  });

  return (
    <div
      ref={setNodeRef}
      aria-label={`Drop into ${label}`}
      data-designos-slot={slotName}
      style={{
        margin: compact ? "4px 0" : "8px 0 12px",
        padding: compact ? "5px 8px" : "9px 12px",
        border: `1px dashed ${isOver ? "#4f46e5" : "#cbd5e1"}`,
        borderRadius: 6,
        background: isOver ? "#eef2ff" : "#f8fafc",
        color: "#64748b",
        fontSize: compact ? 11 : 12,
      }}
    >
      {label} · {count} {count === 1 ? "item" : "items"} · drop here
    </div>
  );
}
