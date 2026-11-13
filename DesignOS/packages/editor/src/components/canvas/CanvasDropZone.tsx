import { useDroppable } from "@dnd-kit/core";

interface Props {
  parentId: string;
  children: React.ReactNode;
  enabled?: boolean;
}

export function CanvasDropZone({ parentId, children, enabled = true }: Props) {
  const { setNodeRef, isOver } = useDroppable({
    id: `children:${encodeURIComponent(parentId)}`,
    data: { kind: "children", parentId },
    disabled: !enabled,
  });

  return (
    <div
      ref={setNodeRef}
      aria-label={enabled ? "Drop into page" : undefined}
      style={{ minHeight: 500, background: enabled && isOver ? "#eef2ff" : "transparent", transition: "background 120ms ease" }}
    >
      {children}
    </div>
  );
}
