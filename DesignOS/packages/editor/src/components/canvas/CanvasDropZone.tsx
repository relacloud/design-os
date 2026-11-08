import { useDroppable } from "@dnd-kit/core";

interface Props {
  parentId: string;
  children: React.ReactNode;
}

export function CanvasDropZone({ parentId, children }: Props) {
  const { setNodeRef, isOver } = useDroppable({
    id: `children:${encodeURIComponent(parentId)}`,
    data: { kind: "children", parentId },
  });

  return (
    <div
      ref={setNodeRef}
      aria-label="Drop into page"
      style={{ minHeight: 500, background: isOver ? "#eef2ff" : "#fff", transition: "background 120ms ease" }}
    >
      {children}
    </div>
  );
}
