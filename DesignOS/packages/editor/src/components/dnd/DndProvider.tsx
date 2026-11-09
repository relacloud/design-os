import {
  DndContext,
  DragEndEvent
} from "@dnd-kit/core";

interface Props {
  children: React.ReactNode;

  onDragEnd(
    event: DragEndEvent
  ): void;
}

export function EditorDndProvider({
  children,
  onDragEnd
}: Props) {

  return (
    <DndContext
      onDragEnd={onDragEnd}
    >
      {children}
    </DndContext>
  );
}